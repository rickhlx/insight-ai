alter table "public"."article_sections" add column "fts" tsvector generated always as (to_tsvector('english'::regconfig, ((content || ' '::text) || context))) stored;

CREATE INDEX sections_fts ON public.article_sections USING gin (fts);


