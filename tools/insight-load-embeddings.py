import pandas as pd
import openai
import numpy as np
import pickle
import csv
import time
from pymilvus import (
    connections,
    utility,
    FieldSchema, CollectionSchema, DataType,
    Collection,
)

fmt = "\n=== {:30} ===\n"

MODEL_NAME = "curie"

DOC_EMBEDDINGS_MODEL = f"text-search-{MODEL_NAME}-doc-001"
QUERY_EMBEDDINGS_MODEL = f"text-search-{MODEL_NAME}-query-001"

print(fmt.format("start connecting to Milvus"))
connections.connect("default", host="localhost", port="19530")

has = utility.has_collection("solomon")
print(f"Does collection solomon exist in Milvus: {has}")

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
        time.sleep(4)
        with open(embedding_cache_path, "wb") as embedding_cache_file:
            pickle.dump(embedding_cache, embedding_cache_file)
    return embedding_cache[(string)]


df = pd.read_csv('insight-data/articles-reduced.csv')
df["id"] = df.index
df = df.set_index(["id"])

# print(f"{len(df)} rows in the data.")
# print(df.sample(5))

collection = Collection("solomon")

for idx, r in df.iterrows():
    # Make sure we generate the embeddings with the title of the entry
    # from the insight
    content = r.title.title() + ' - ' + r.content
    data = [
        [idx],
        [r.title],
        [content],
        [r.tokens],
        [doc_embedding_from_string(content, r.title)],
    ]
    # print(content)
    mr = collection.insert(data)
    print(r.title)
    # print(mr)
    # break
