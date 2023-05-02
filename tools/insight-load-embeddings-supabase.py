
import os
from supabase import create_client, Client

import pandas as pd
import openai
import numpy as np
import pickle
import csv
import time

url: str = os.environ.get("SUPABASE_URL")
key: str = os.environ.get("SUPABASE_KEY")
supabase: Client = create_client(url, key)

fmt = "\n=== {:30} ===\n"

MODEL_NAME = "curie"

DOC_EMBEDDINGS_MODEL = f"text-search-{MODEL_NAME}-doc-001"
QUERY_EMBEDDINGS_MODEL = f"text-search-{MODEL_NAME}-query-001"

MODEL_NAME = "curie"


def get_embedding(text, model) -> list:
    result = openai.Embedding.create(
        model=model,
        input=text
    )
    return result["data"][0]["embedding"]


def get_doc_embedding(text) -> list:
    return get_embedding(text, DOC_EMBEDDINGS_MODEL)


def get_query_embedding(text) -> list:
    return get_embedding(text, QUERY_EMBEDDINGS_MODEL)

# define a function to retrieve embeddings from the cache if present, and otherwise request via the API

def doc_embedding_from_string(
    string: str,
    index: str,
) -> list:
    # set path to embedding cache
    # print(index.strip().lower())
    embedding_cache_path = "cache/" + index.strip().lower() + ".pkl"
    # load the cache if it exists, and save a copy to disk
    try:
        embedding_cache = pd.read_pickle(embedding_cache_path)
    except FileNotFoundError:
        embedding_cache = {}
    with open(embedding_cache_path, "wb") as embedding_cache_file:
        pickle.dump(embedding_cache, embedding_cache_file)

    """Return embedding of given string, using a cache to avoid recomputing."""
    if (string) not in embedding_cache.keys():
        embedding_cache[(string)] = get_doc_embedding(string)
        print('NOT FOUND')
        time.sleep(3.33)
        with open(embedding_cache_path, "wb") as embedding_cache_file:
            pickle.dump(embedding_cache, embedding_cache_file)
    return embedding_cache[(string)]


df = pd.read_csv('insight-data/articles.csv')
df["id"] = df.index
df = df.set_index(["id"])

# print(f"{len(df)} rows in the data.")
# print(df.sample(5))

for idx, r in df.iterrows():
    # Make sure we generate the embeddings with the title of the entry
    # from the insight
    content = r.title.title() + ': ' + r.content
    # data = [
    #     [idx],
    #     [r.title],
    #     [content],
    #     [r.tokens],
    #     [doc_embedding_from_string(content, r.title)],
    # ]
    # print(content)
    # mr = collection.insert(data)
    # print(r.title)
    # print(mr)
    # break
    data = supabase.table("entries").insert({"title": r.title, "body": content, "tokens": r.tokens, "embedding": doc_embedding_from_string(content, r.title)}).execute()
    assert len(data.data) > 0