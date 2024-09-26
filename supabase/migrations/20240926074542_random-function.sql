CREATE OR REPLACE FUNCTION get_random_article_sections()
RETURNS TABLE (
  title TEXT,
  parent TEXT,
  citation TEXT,
  content TEXT,
  context TEXT,
  PID BIGINT
) AS $$
BEGIN
  RETURN QUERY
  WITH selected_article AS (
    SELECT articles.id, articles.title, articles.parent, articles.citation
    FROM articles
    WHERE articles.parent LIKE '%Insight%'
    ORDER BY RANDOM()
    LIMIT 1
  )
  SELECT 
    a.title, 
    a.parent, 
    a.citation, 
    s.content, 
    s.context,
    s.pid
  FROM article_sections s
  JOIN articles a ON a.id = s.article_id
  WHERE s.article_id = (SELECT id FROM selected_article)
  ORDER BY s.pid;
END;
$$ LANGUAGE plpgsql;
