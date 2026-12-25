// Tables de la base de données : comptes (Better Auth), « j'aime »,
// tenues enregistrées et looks créés par les membres.
// Utilisé à chaque déploiement (avant le build) et par `npm run db:setup`.
// On peut le relancer sans risque : rien n'est effacé.
import { betterAuth } from "better-auth";
import { getMigrations } from "better-auth/db/migration";

const SQL = `
  create table if not exists look_like (
    user_id text not null references "user"(id) on delete cascade,
    look_id text not null,
    created_at timestamptz not null default now(),
    primary key (user_id, look_id)
  );
  create index if not exists look_like_look_id on look_like (look_id);

  create table if not exists saved_look (
    user_id text not null references "user"(id) on delete cascade,
    look_id text not null,
    created_at timestamptz not null default now(),
    primary key (user_id, look_id)
  );

  create table if not exists user_photo (
    id text primary key,
    user_id text not null references "user"(id) on delete cascade,
    mime text not null,
    width integer not null,
    height integer not null,
    data bytea not null,
    created_at timestamptz not null default now()
  );

  create table if not exists user_look (
    id text primary key,
    user_id text not null references "user"(id) on delete cascade,
    mode text not null check (mode in ('photo', 'articles')),
    title text not null,
    description text not null default '',
    style text,
    event text,
    photo_id text references user_photo(id) on delete set null,
    created_at timestamptz not null default now()
  );
  create index if not exists user_look_user_id on user_look (user_id);

  create table if not exists user_look_item (
    look_id text not null references user_look(id) on delete cascade,
    position integer not null,
    name text not null,
    category text not null,
    url text,
    price numeric(8, 2),
    photo_id text references user_photo(id) on delete set null,
    outline jsonb,
    primary key (look_id, position)
  );

  -- Profil d'un membre (page « Mon compte » et page publique /membre/[id]) :
  -- bio, photo de profil, photo de couverture et liens vers ses réseaux.
  create table if not exists user_profile (
    user_id text primary key references "user"(id) on delete cascade,
    bio text not null default '',
    avatar_photo_id text references user_photo(id) on delete set null,
    cover_photo_id text references user_photo(id) on delete set null,
    links jsonb not null default '{}'::jsonb,
    updated_at timestamptz not null default now()
  );

  -- Résultat du questionnaire « Trouve ton style » gardé par un membre :
  -- son style et ses réponses (même format que l'adresse de la page).
  create table if not exists user_style (
    user_id text primary key references "user"(id) on delete cascade,
    style text not null,
    answers text not null,
    updated_at timestamptz not null default now()
  );

  -- « Ma garde-robe » : les vêtements qu'un membre possède déjà.
  -- photo : petite image réduite (data:image/…), ou rien.
  create table if not exists wardrobe_item (
    id text primary key,
    user_id text not null references "user"(id) on delete cascade,
    kind text not null,
    color text not null,
    photo text,
    created_at timestamptz not null default now()
  );
  create index if not exists wardrobe_item_user_id on wardrobe_item (user_id);

  -- Vérification des articles chez les boutiques (chaque nuit, /api/verifier-articles).
  -- state : ok, out_of_stock (épuisé), gone (supprimé). streak = nombre de
  -- vérifications d'affilée avec ce même résultat (on attend 2 avant d'agir).
  create table if not exists product_check (
    product_id text primary key,
    url text not null,
    state text not null,
    price numeric(8, 2),
    streak integer not null default 1,
    seen_at timestamptz, -- dernière fois vu en vente
    checked_at timestamptz not null default now(),
    last_result text not null, -- dernier résultat, y compris « blocked » (boutique qui refuse les robots)
    detail text not null default ''
  );

  -- Vérification de la nuit des photos (photos de looks et d'articles).
  -- state : ok, broken (adresse morte : 404, pas une image…). Les refus
  -- incertains (boutique qui bloque, réseau) ne changent pas l'état.
  create table if not exists image_check (
    url text primary key,
    state text not null,
    streak integer not null default 1,
    checked_at timestamptz not null default now(),
    detail text not null default ''
  );
  -- Nouvelle adresse de la même photo, retrouvée sur la fiche de la boutique
  -- (les boutiques Shopify renomment parfois leurs photos).
  alter table image_check add column if not exists replacement text;

  -- « L'avis des copines » : deux looks à départager, et le nombre de voix.
  create table if not exists look_vote (
    id text primary key,
    look_a text not null,
    look_b text not null,
    votes_a integer not null default 0,
    votes_b integer not null default 0,
    created_at timestamptz not null default now()
  );

  -- Statistiques anonymes : des totaux par jour, sans rien sur les personnes
  -- (voir src/lib/stats.ts).
  create table if not exists site_stat (
    day date not null,
    name text not null,
    detail text not null default '',
    n integer not null default 0,
    primary key (day, name, detail)
  );

  create table if not exists product_check_run (
    id serial primary key,
    started_at timestamptz not null default now(),
    finished_at timestamptz,
    summary jsonb
  );
`;

/** @param {import("pg").Pool} pool */
export async function setupDatabase(pool) {
  // Mêmes réglages que src/lib/auth.ts pour les tables des comptes.
  const { runMigrations } = await getMigrations(
    // (la clé ne sert à rien ici : cette instance ne fait que lister les tables)
    betterAuth({ database: pool, secret: "preparation-des-tables-seulement", emailAndPassword: { enabled: true } }).options,
  );
  await runMigrations();

  const client = await pool.connect();
  try {
    // Un seul à la fois prépare la base. Verrou lié à la transaction (et non à la
    // connexion) : il est toujours rendu au commit, même derrière le « pooler » de
    // Neon. Avec un verrou de connexion, il pouvait rester bloqué et figer le site.
    await client.query("begin");
    await client.query("set local lock_timeout = '20s'");
    await client.query("select pg_advisory_xact_lock(424243)");
    await client.query(SQL);
    await client.query("commit");
  } catch (error) {
    await client.query("rollback").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}
