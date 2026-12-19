import "server-only";
import { cache } from "react";
import { isDatabaseConfigured, pool } from "@/lib/db";
import { normalizeSocial, socialNetworks, type SocialLinks } from "@/lib/social";

// Profil d'un membre : bio, photo de profil, photo de couverture, réseaux.

export const BIO_MAX = 300;

export type Profile = {
  bio: string;
  avatarId: string | null;
  coverId: string | null;
  links: SocialLinks;
};

export type PublicProfile = Profile & { id: string; name: string; createdAt: Date };

export const emptyProfile: Profile = { bio: "", avatarId: null, coverId: null, links: {} };

type Row = {
  id: string;
  name: string;
  created_at: Date;
  bio: string | null;
  avatar_photo_id: string | null;
  cover_photo_id: string | null;
  links: SocialLinks | null;
};

// On ne garde que les réseaux connus, et des liens propres (au cas où).
function cleanLinks(links: SocialLinks | null): SocialLinks {
  const out: SocialLinks = {};
  for (const n of socialNetworks) {
    const v = links?.[n.key];
    if (typeof v === "string") {
      const url = normalizeSocial(n, v);
      if (url) out[n.key] = url;
    }
  }
  return out;
}

export const getPublicProfile = cache(async (userId: string): Promise<PublicProfile | null> => {
  if (!isDatabaseConfigured) return null;
  const { rows } = await pool.query<Row>(
    `select u.id, u.name, u."createdAt" as created_at, p.bio, p.avatar_photo_id, p.cover_photo_id, p.links
       from "user" u left join user_profile p on p.user_id = u.id
      where u.id = $1`,
    [userId],
  );
  const r = rows[0];
  if (!r) return null;
  return {
    id: r.id,
    name: r.name,
    createdAt: new Date(r.created_at),
    bio: r.bio ?? "",
    avatarId: r.avatar_photo_id,
    coverId: r.cover_photo_id,
    links: cleanLinks(r.links),
  };
});

export async function getProfile(userId: string): Promise<Profile> {
  const p = await getPublicProfile(userId);
  return p ? { bio: p.bio, avatarId: p.avatarId, coverId: p.coverId, links: p.links } : emptyProfile;
}

/** Erreur à montrer telle quelle (un lien qui ne va pas…). */
export class ProfileError extends Error {}

export async function saveProfileText(userId: string, bio: string, rawLinks: Record<string, string>): Promise<void> {
  const cleanBio = bio.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  if (cleanBio.length > BIO_MAX) throw new ProfileError(`Ta bio fait plus de ${BIO_MAX} caractères.`);
  const links: SocialLinks = {};
  for (const n of socialNetworks) {
    const url = normalizeSocial(n, rawLinks[n.key] ?? "");
    if (url === null) {
      throw new ProfileError(
        n.key === "site"
          ? "Le lien de ton site n'est pas valable."
          : `Le lien ${n.name} n'est pas valable : écris ton pseudo ou colle un lien ${n.name}.`,
      );
    }
    if (url) links[n.key] = url;
  }
  await pool.query(
    `insert into user_profile (user_id, bio, links) values ($1, $2, $3)
     on conflict (user_id) do update set bio = excluded.bio, links = excluded.links, updated_at = now()`,
    [userId, cleanBio, JSON.stringify(links)],
  );
}

/**
 * Met une photo (déjà envoyée par /api/photos) comme photo de profil ou de
 * couverture, ou l'enlève (photoId null). L'ancienne photo est effacée.
 */
export async function setProfilePhoto(userId: string, kind: "avatar" | "cover", photoId: string | null): Promise<void> {
  const column = kind === "avatar" ? "avatar_photo_id" : "cover_photo_id";
  if (photoId) {
    const { rowCount } = await pool.query("select 1 from user_photo where id = $1 and user_id = $2", [photoId, userId]);
    if (!rowCount) throw new ProfileError("Cette photo est introuvable.");
  }
  const { rows } = await pool.query<{ old: string | null }>(
    `select ${column} as old from user_profile where user_id = $1`,
    [userId],
  );
  const old = rows[0]?.old ?? null;
  await pool.query(
    `insert into user_profile (user_id, ${column}) values ($1, $2)
     on conflict (user_id) do update set ${column} = excluded.${column}, updated_at = now()`,
    [userId, photoId],
  );
  if (old && old !== photoId) await pool.query("delete from user_photo where id = $1 and user_id = $2", [old, userId]);
}
