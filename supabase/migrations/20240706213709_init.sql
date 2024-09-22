-- Enable pgvector extension
create extension if not exists "vector" with schema "extensions";

-- Stores the article sources with checksums
create table "public"."articles" (
  id bigint primary key,
  checksum text,
  title text,
  parent text,
  citation text,
  url text
);
alter table "public"."articles"
  enable row level security;

-- Stores the actual embeddings with some metadata
create table "public"."article_sections" (
  article_id bigint references articles(id),
  content text,
  pid bigint,
  embedding vector(1536),
  context text,
);
alter table "public"."article_sections"
  enable row level security;

-- Allow read access for all users
create policy "Enable read access for all users"
on "public"."article_sections"
as permissive
for select
to public
using (true);

create policy "Enable read access for all users"
on "public"."articles"
as permissive
for select
to public
using (true);
