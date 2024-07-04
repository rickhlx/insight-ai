import pandas as pd
from openai import OpenAI

client = OpenAI()
import numpy as np
import pickle
from transformers import GPT2TokenizerFast
import csv
import time

print("Welcome to Insight AI, your friendly neighboorhood chatbot. Please wait while I load.")

COMPLETIONS_MODEL = "text-davinci-003"

df = pd.read_csv('insight-data/articles.csv')
df["id"] = df.index
df = df.set_index(["id"])
# print(f"{len(df)} rows in the data.")
# print(df.sample(5))

MODEL_NAME = "curie"

DOC_EMBEDDINGS_MODEL = f"text-search-{MODEL_NAME}-doc-001"
QUERY_EMBEDDINGS_MODEL = f"text-search-{MODEL_NAME}-query-001"

embedding_cache_path_to_load = "default.pkl"
embedding_cache_path_to_save = "default.pkl"


def get_embedding(text, model) -> list:
    result = client.embeddings.create(model=model,
    input=text)
    return result.data[0].embedding


def get_doc_embedding(text) -> list:
    return get_embedding(text, DOC_EMBEDDINGS_MODEL)


def get_query_embedding(text) -> list:
    return get_embedding(text, QUERY_EMBEDDINGS_MODEL)


def compute_doc_embeddings(df) -> dict:
    """
    Create an embedding for each row in the dataframe using the OpenAI Embeddings API.

    Return a dictionary that maps between each embedding vector and the index of the row that it corresponds to.
    """
    return {
        idx: doc_embedding_from_string(r.content.replace("\n", " "), r.title) for idx, r in df.iterrows()
    }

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


def vector_similarity(x: list, y: list) -> float:
    """
    We could use cosine similarity or dot product to calculate the similarity between vectors.
    In practice, we have found it makes little difference. 
    """
    return np.dot(np.array(x), np.array(y))


def order_document_sections_by_query_similarity(query, contexts: dict) -> list:
    """
    Find the query embedding for the supplied query, and compare it against all of the pre-calculated document embeddings
    to find the most relevant sections. 

    Return the list of document sections, sorted by relevance in descending order.
    """
    query_embedding = get_query_embedding(query)
    print(query_embedding)

    document_similarities = sorted([
        (vector_similarity(query_embedding, doc_embedding), doc_index) for doc_index, doc_embedding in contexts.items()
    ], reverse=True)

    return document_similarities


context_embeddings = compute_doc_embeddings(df)

# print(order_document_sections_by_query_similarity("Who the Levite named Korah?", context_embeddings)[:10])

MAX_SECTION_LEN = 500
SEPARATOR = "\n* "

tokenizer = GPT2TokenizerFast.from_pretrained("gpt2")
separator_len = len(tokenizer.tokenize(SEPARATOR))

# print(f"Context separator contains {separator_len} tokens")


def construct_prompt(question: str, context_embeddings: dict, df: pd.DataFrame) -> str:
    """
    Fetch relevant 
    """
    most_relevant_document_sections = order_document_sections_by_query_similarity(
        question, context_embeddings)

    chosen_sections = []
    chosen_sections_len = 0
    chosen_sections_indexes = []

    for _, section_index in most_relevant_document_sections:
        # Add contexts until we run out of space.
        document_section = df.loc[section_index]

        chosen_sections_len += document_section.tokens + separator_len
        if chosen_sections_len > MAX_SECTION_LEN:
            break

        chosen_sections.append(
            SEPARATOR + document_section.content.replace("\n", " "))
        chosen_sections_indexes.append(str(section_index))

    # Useful diagnostic information
    # print(f"Selected {len(chosen_sections)} document sections:")
    # print("\n".join(chosen_sections_indexes))

    header = """Explain the following question like I'm 5 years old using the following context. \n\nContext:\n"""

    return header + "".join(chosen_sections) + "\n\nQ:" + question + " A:"


prompt = construct_prompt(
    "Where did Adam and Eve live?",
    context_embeddings,
    df
)

print("===\n", prompt)

# COMPLETIONS_API_PARAMS = {
#     # We use temperature of 0.0 because it gives the most predictable, factual answer.
#     "temperature": 0.5,
#     "max_tokens": 500,
#     "model": COMPLETIONS_MODEL,
# }


# def answer_query_with_context(
#     query: str,
#     df: pd.DataFrame,
#     context_embeddings: dict[(str, str), np.array],
#     show_prompt: bool = False
# ) -> str:
#     prompt = construct_prompt(
#         query,
#         context_embeddings,
#         df
#     )

#     if show_prompt:
#         print(prompt)

#     response = openai.Completion.create(
#                 prompt=prompt,
#                 **COMPLETIONS_API_PARAMS
#             )

#     return response["choices"][0]["text"].strip(" \n")

# question = ''

# while question != 'quit':
#     question = input("What would you like to know?, or enter 'quit': ")

#     if question != 'quit':
#         print(answer_query_with_context(question, df, context_embeddings))
