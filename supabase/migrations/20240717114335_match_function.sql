-- Create embedding similarity search functions
CREATE OR REPLACE FUNCTION public.match_article_sections(embedding vector, match_threshold double precision, match_count integer, min_content_length integer)
 RETURNS TABLE(title text, parent text, citation text, url text, content text, similarity double precision)
 LANGUAGE plpgsql
AS $function$#variable_conflict use_variable
begin
  return query
  select
    articles.title,
    articles.parent,
    articles.citation,
    articles.url,
    article_sections.content,
    (article_sections.embedding <#> embedding) * -1 as similarity
  from article_sections JOIN articles ON article_id = articles.id

  -- We only care about sections that have a useful amount of content
  where length(article_sections.content) >= min_content_length

  -- The dot product is negative because of a Postgres limitation, so we negate it
  and (article_sections.embedding <#> embedding) * -1 > match_threshold

  -- OpenAI embeddings are normalized to length 1, so
  -- cosine similarity and dot product will produce the same results.
  -- Using dot product which can be computed slightly faster.
  --
  -- For the different syntaxes, see https://github.com/pgvector/pgvector
  order by article_sections.embedding <#> embedding

  limit match_count;
end;$function$
;