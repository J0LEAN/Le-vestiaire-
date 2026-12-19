import "server-only";
import { randomBytes } from "node:crypto";
import sharp from "sharp";
import { events, styles } from "@/data/categories";
import { isDatabaseConfigured, pool } from "@/lib/db";
import {
  itemCategories,
  type Creation,
  type CreationInput,
  type CreationItem,
  type Outline,
} from "@/lib/creation-types";

// Looks créés par les membres : photos, looks et articles, gardés dans la base.

// Erreur à montrer telle quelle à la personne (ce qu'elle a oublié de remplir…).
export class CreationError extends Error {}

const newId = (prefix: string) => `${prefix}${randomBytes(9).toString("base64url")}`;

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
const MAX_SIDE = 1600;

// Enregistre une photo envoyée par une personne. On la ré-encode en JPEG :
// taille raisonnable, bonne orientation, et sans les infos cachées du
// téléphone (position GPS, appareil…).
export async function savePhoto(userId: string, input: Buffer): Promise<{ id: string; width: number; height: number }> {
  const { data, info } = await sharp(input, { limitInputPixels: 50_000_000 })
    .rotate()
    .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: "inside", withoutEnlargement: true })
    .flatten({ background: "#ffffff" })
    .jpeg({ quality: 84, mozjpeg: true })
    .toBuffer({ resolveWithObject: true });
  const id = newId("p-");
  await pool.query(
    "insert into user_photo (id, user_id, mime, width, height, data) values ($1, $2, 'image/jpeg', $3, $4, $5)",
    [id, userId, info.width, info.height, data],
  );
  return { id, width: info.width, height: info.height };
}

export async function getPhoto(id: string): Promise<{ mime: string; data: Buffer } | null> {
  if (!isDatabaseConfigured) return null;
  const { rows } = await pool.query<{ mime: string; data: Buffer }>(
    "select mime, data from user_photo where id = $1",
    [id],
  );
  return rows[0] ?? null;
}

// ── Vérification de ce que le formulaire envoie ─────────────────────────────

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

function cleanUrl(v: unknown): string | null {
  const s = text(v, 2000);
  if (!s) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

function cleanOutline(v: unknown): Outline | null {
  if (!Array.isArray(v)) return null;
  let points = 0;
  const outline: Outline = [];
  for (const polygon of v.slice(0, 20)) {
    if (!Array.isArray(polygon)) continue;
    const rings: [number, number][][] = [];
    for (const ring of polygon.slice(0, 10)) {
      if (!Array.isArray(ring)) continue;
      const pts: [number, number][] = [];
      for (const p of ring) {
        if (!Array.isArray(p) || typeof p[0] !== "number" || typeof p[1] !== "number") continue;
        if (!Number.isFinite(p[0]) || !Number.isFinite(p[1])) continue;
        pts.push([Math.min(1, Math.max(0, +p[0].toFixed(4))), Math.min(1, Math.max(0, +p[1].toFixed(4)))]);
      }
      if (pts.length >= 3) rings.push(pts);
      points += pts.length;
    }
    if (rings.length) outline.push(rings);
  }
  if (points > 4000) throw new CreationError("Contour trop détaillé");
  return outline.length ? outline : null;
}

function cleanInput(raw: unknown): CreationInput {
  const r = (raw ?? {}) as Record<string, unknown>;
  const mode = r.mode === "photo" ? "photo" : r.mode === "articles" ? "articles" : null;
  if (!mode) throw new CreationError("Méthode inconnue");
  const title = text(r.title, 80);
  if (!title) throw new CreationError("Donne un nom à ton look.");
  const style = styles.some((s) => s.slug === r.style) ? (r.style as string) : null;
  const event = events.some((e) => e.slug === r.event) ? (r.event as string) : null;
  const photoId = typeof r.photoId === "string" ? r.photoId : null;
  if (mode === "photo" && !photoId) throw new CreationError("Ajoute la photo de ton look.");

  const items: CreationItem[] = (Array.isArray(r.items) ? r.items : []).slice(0, 20).map((rawItem) => {
    const i = (rawItem ?? {}) as Record<string, unknown>;
    const category = typeof i.category === "string" && i.category in itemCategories ? (i.category as CreationItem["category"]) : "autre";
    const price = typeof i.price === "number" && Number.isFinite(i.price) && i.price >= 0 && i.price < 100000 ? Math.round(i.price * 100) / 100 : null;
    return {
      name: text(i.name, 80) || itemCategories[category],
      category,
      url: cleanUrl(i.url),
      price,
      photoId: mode === "articles" && typeof i.photoId === "string" ? i.photoId : null,
      outline: mode === "photo" ? cleanOutline(i.outline) : null,
    };
  });
  if (items.length === 0) throw new CreationError("Ajoute au moins un article.");
  if (mode === "articles" && items.some((i) => !i.photoId)) throw new CreationError("Chaque article a besoin d'une photo.");
  if (mode === "photo" && items.some((i) => !i.outline)) throw new CreationError("Chaque article doit avoir sa zone sur la photo.");

  return { mode, title, description: text(r.description, 500), style, event, photoId: mode === "photo" ? photoId : null, items };
}

// Crée le look. Les photos utilisées doivent appartenir à la personne.
export async function createCreation(userId: string, raw: unknown): Promise<string> {
  const input = cleanInput(raw);
  const photoIds = [input.photoId, ...input.items.map((i) => i.photoId)].filter((p): p is string => Boolean(p));
  const { rows } = await pool.query<{ id: string }>(
    "select id from user_photo where user_id = $1 and id = any($2)",
    [userId, photoIds],
  );
  if (rows.length !== new Set(photoIds).size) throw new CreationError("Photo introuvable, renvoie-la.");

  const id = newId("c-");
  const client = await pool.connect();
  try {
    await client.query("begin");
    await client.query(
      `insert into user_look (id, user_id, mode, title, description, style, event, photo_id)
       values ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [id, userId, input.mode, input.title, input.description, input.style, input.event, input.photoId],
    );
    for (const [position, item] of input.items.entries()) {
      await client.query(
        `insert into user_look_item (look_id, position, name, category, url, price, photo_id, outline)
         values ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [id, position, item.name, item.category, item.url, item.price, item.photoId, item.outline ? JSON.stringify(item.outline) : null],
      );
    }
    await client.query("commit");
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    client.release();
  }
  return id;
}

export async function deleteCreation(userId: string, id: string): Promise<void> {
  const { rows } = await pool.query<{ photo_id: string | null }>(
    `select l.photo_id from user_look l where l.id = $1 and l.user_id = $2
     union all
     select i.photo_id from user_look_item i join user_look l on l.id = i.look_id where l.id = $1 and l.user_id = $2`,
    [id, userId],
  );
  await pool.query("delete from user_look where id = $1 and user_id = $2", [id, userId]);
  const photoIds = rows.map((r) => r.photo_id).filter(Boolean);
  if (photoIds.length) await pool.query("delete from user_photo where user_id = $1 and id = any($2)", [userId, photoIds]);
  await pool.query("delete from look_like where look_id = $1", [id]);
  await pool.query("delete from saved_look where look_id = $1", [id]);
}

// ── Lecture ────────────────────────────────────────────────────────────────

type LookRow = {
  id: string;
  mode: Creation["mode"];
  title: string;
  description: string;
  style: string | null;
  event: string | null;
  photo_id: string | null;
  photo_width: number | null;
  photo_height: number | null;
  author: string;
  author_is_new: boolean;
  user_id: string;
  created_at: Date;
};
type ItemRow = {
  look_id: string;
  name: string;
  category: CreationItem["category"];
  url: string | null;
  price: string | null;
  photo_id: string | null;
  outline: Outline | null;
};

// Un membre est « nouveau » pendant ses 30 premiers jours sur le site.
const NEW_MEMBER_DAYS = 30;

async function readCreations(where: string, params: unknown[], limit = 60, order = "desc"): Promise<Creation[]> {
  if (!isDatabaseConfigured) return [];
  const { rows: looks } = await pool.query<LookRow>(
    `select l.id, l.mode, l.title, l.description, l.style, l.event, l.photo_id, l.created_at, l.user_id,
            p.width as photo_width, p.height as photo_height, u.name as author,
            u."createdAt" > now() - interval '${NEW_MEMBER_DAYS} days' as author_is_new
       from user_look l
       join "user" u on u.id = l.user_id
       left join user_photo p on p.id = l.photo_id
      where ${where}
      order by l.created_at ${order === "asc" ? "asc" : "desc"}
      limit ${limit}`,
    params,
  );
  if (looks.length === 0) return [];
  const { rows: items } = await pool.query<ItemRow>(
    `select look_id, name, category, url, price, photo_id, outline
       from user_look_item where look_id = any($1) order by position`,
    [looks.map((l) => l.id)],
  );
  return looks.map((l) => ({
    id: l.id,
    mode: l.mode,
    title: l.title,
    description: l.description,
    style: l.style,
    event: l.event,
    photoId: l.photo_id,
    photoWidth: l.photo_width,
    photoHeight: l.photo_height,
    author: l.author,
    authorIsNew: l.author_is_new,
    authorId: l.user_id,
    createdAt: l.created_at.toISOString(),
    items: items
      .filter((i) => i.look_id === l.id)
      .map((i) => ({
        name: i.name,
        category: i.category,
        url: i.url,
        price: i.price === null ? null : Number(i.price),
        photoId: i.photo_id,
        outline: i.outline,
      })),
  }));
}

export async function getCreations(): Promise<Creation[]> {
  return readCreations("true", []);
}

// Les tout premiers looks publiés sur le site (mis en avant sur la page Communauté).
export async function getFirstCreations(limit: number): Promise<Creation[]> {
  return readCreations("true", [], limit, "asc");
}

export async function getCreation(id: string): Promise<Creation | null> {
  return (await readCreations("l.id = $1", [id], 1))[0] ?? null;
}

export async function getCreationsByUser(userId: string): Promise<Creation[]> {
  return readCreations("l.user_id = $1", [userId], 200);
}

export async function creationExists(id: string): Promise<boolean> {
  if (!isDatabaseConfigured) return false;
  const { rowCount } = await pool.query("select 1 from user_look where id = $1", [id]);
  return Boolean(rowCount);
}

export const photoUrl = (id: string) => `/api/photos/${id}`;
