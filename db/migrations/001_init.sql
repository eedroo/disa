-- Backoffice schema. Applied automatically before every build (scripts/migrate.mjs).
-- Migrations are append-only: never edit a file that has run in production; add 002_….sql instead.

CREATE TABLE IF NOT EXISTS admin_users (
  id              serial PRIMARY KEY,
  email           text NOT NULL UNIQUE,
  name            text NOT NULL,
  password_hash   text NOT NULL,
  session_version integer NOT NULL DEFAULT 1,
  created_at      timestamptz NOT NULL DEFAULT now(),
  last_login_at   timestamptz
);

CREATE TABLE IF NOT EXISTS login_attempts (
  id           serial PRIMARY KEY,
  email        text NOT NULL,
  succeeded    boolean NOT NULL,
  attempted_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS login_attempts_email_time ON login_attempts (email, attempted_at);

-- Uploaded photo/video for a named image place (src/config/slots.ts).
-- Slots without a row fall back to public/images/<slot>.* and then a placeholder.
CREATE TABLE IF NOT EXISTS media_slots (
  slot             text PRIMARY KEY,
  image_url        text,
  alt              text,
  video_url        text,
  video_mobile_url text,
  updated_at       timestamptz NOT NULL DEFAULT now()
);

-- Text overrides edited in the backoffice (Texts). Key = content path, e.g. "home.hero.title".
CREATE TABLE IF NOT EXISTS content_texts (
  key        text PRIMARY KEY,
  value      text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Contact channels and other key/value settings (src/config/site.ts → channels).
CREATE TABLE IF NOT EXISTS settings (
  key        text PRIMARY KEY,
  value      text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS collections (
  id          serial PRIMARY KEY,
  slug        text NOT NULL UNIQUE,
  title       text NOT NULL,
  description text NOT NULL DEFAULT '',
  cover_url   text,
  position    integer NOT NULL DEFAULT 0,
  published   boolean NOT NULL DEFAULT true,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- Portfolio items. Core columns are shared by every site; client-specific
-- attributes (year, technique, availability…) live in `fields`, described in
-- src/config/items.ts, so they need no migration.
CREATE TABLE IF NOT EXISTS items (
  id            serial PRIMARY KEY,
  slug          text NOT NULL UNIQUE,
  title         text NOT NULL,
  collection_id integer REFERENCES collections (id) ON DELETE SET NULL,
  summary       text NOT NULL DEFAULT '',
  description   text NOT NULL DEFAULT '',
  fields        jsonb NOT NULL DEFAULT '{}'::jsonb,
  published     boolean NOT NULL DEFAULT false,
  featured      boolean NOT NULL DEFAULT false,
  position      integer NOT NULL DEFAULT 0,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS items_collection ON items (collection_id);

-- Images of an item, in order. The first one is the cover.
CREATE TABLE IF NOT EXISTS item_images (
  id         serial PRIMARY KEY,
  item_id    integer NOT NULL REFERENCES items (id) ON DELETE CASCADE,
  url        text NOT NULL,
  alt        text NOT NULL DEFAULT '',
  position   integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS item_images_item ON item_images (item_id, position);

-- Contact form submissions (backoffice → Messages).
CREATE TABLE IF NOT EXISTS messages (
  id         serial PRIMARY KEY,
  name       text NOT NULL,
  email      text NOT NULL,
  topic      text NOT NULL DEFAULT '',
  item_id    integer REFERENCES items (id) ON DELETE SET NULL,
  item_title text,
  body       text NOT NULL,
  read_at    timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
