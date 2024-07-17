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
  embedding vector(1536)
);
alter table "public"."article_sections"
  enable row level security;

-- Create embedding similarity search functions
CREATE OR REPLACE FUNCTION public.match_article_sections(embedding vector, match_threshold double precision, match_count integer, min_content_length integer)
 RETURNS TABLE(id bigint, title text, body text, similarity double precision)
 LANGUAGE plpgsql
AS $function$#variable_conflict use_variable
begin
  return query
  select
    article_sections.body,
    (article_section.embedding <#> embedding) * -1 as similarity
  from article_section

  -- We only care about sections that have a useful amount of content
  where length(article_section.body) >= min_content_length

  -- The dot product is negative because of a Postgres limitation, so we negate it
  and (article_section.embedding <#> embedding) * -1 > match_threshold

  -- OpenAI embeddings are normalized to length 1, so
  -- cosine similarity and dot product will produce the same results.
  -- Using dot product which can be computed slightly faster.
  --
  -- For the different syntaxes, see https://github.com/pgvector/pgvector
  order by article_section.embedding <#> embedding

  limit match_count;
end;$function$
;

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
