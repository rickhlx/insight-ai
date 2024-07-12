-- Enable pgvector extension
create extension if not exists "vector" with schema "extensions";

-- Stores the actual embeddings with some metadata
create table "public"."article_section" (
  id bigserial primary key,
  title text,
  body text,
  embedding vector(1536)
);
alter table "public"."article_section"
  enable row level security;

-- Create embedding similarity search functions
create or replace function match_page_sections(
    embedding vector(1536),
    match_threshold float,
    match_count int,
    min_content_length int
)
returns table (
    id bigint,
    title text,
    body text,
    similarity float
)
language plpgsql
as $$
#variable_conflict use_variable
begin
  return query
  select
    article_section.id,
    article_section.title,
    article_section.body,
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
end;
$$;
