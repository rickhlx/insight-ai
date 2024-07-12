drop function if exists "public"."match_page_sections"(embedding vector, match_threshold double precision, match_count integer, min_content_length integer);

set check_function_bodies = off;

CREATE OR REPLACE FUNCTION public.match_article_sections(embedding vector, match_threshold double precision, match_count integer, min_content_length integer)
 RETURNS TABLE(id bigint, title text, body text, similarity double precision)
 LANGUAGE plpgsql
AS $function$#variable_conflict use_variable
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
end;$function$
;

create policy "Enable read access for all users"
on "public"."article_section"
as permissive
for select
to public
using (true);



