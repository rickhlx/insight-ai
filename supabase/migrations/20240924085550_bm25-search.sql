DROP FUNCTION match_article_sections;

CREATE OR REPLACE FUNCTION public.match_article_sections_with_text_search(
    embedding vector, 
    match_count integer, 
    min_content_length integer, 
    search_query text,
    semantic_weight float DEFAULT 0.8,
    bm25_weight float DEFAULT 0.2
)
RETURNS TABLE(
    title text, 
    parent text, 
    citation text, 
    url text, 
    content text, 
    similarity double precision, 
    text_rank double precision, 
    combined_score double precision
)
LANGUAGE plpgsql
AS $function$#variable_conflict use_variable
BEGIN
    RETURN QUERY
    WITH bm25_results AS (
        -- Full-text search results with ranking
        SELECT 
            article_sections.article_id, 
            ts_rank_cd(to_tsvector('english', article_sections.content), plainto_tsquery(search_query)) AS text_rank
        FROM article_sections
        WHERE to_tsvector('english', article_sections.content) @@ plainto_tsquery(search_query)
    ),
    similarity_results AS (
        -- Embedding similarity results
        SELECT
            articles.title,
            articles.parent,
            articles.citation,
            articles.url,
            article_sections.content,
            (article_sections.embedding <#> embedding) * -1 AS similarity,
            article_sections.article_id
        FROM article_sections
        JOIN articles ON article_sections.article_id = articles.id
        WHERE length(article_sections.content) >= min_content_length
        ORDER BY article_sections.embedding <#> embedding
        LIMIT match_count
    )
    -- Combine both full-text search results and embedding similarity results
    SELECT 
        sr.title,
        sr.parent,
        sr.citation,
        sr.url,
        sr.content,
        sr.similarity,
        COALESCE(br.text_rank, 0) AS text_rank,
        (sr.similarity * semantic_weight) + (COALESCE(br.text_rank, 0) * bm25_weight) AS combined_score
    FROM similarity_results sr
    LEFT JOIN bm25_results br
    ON sr.article_id = br.article_id
    ORDER BY combined_score DESC
    LIMIT match_count;
END;
$function$;
