import openai
from transformers import GPT2TokenizerFast
import milvus
import os


MODEL_NAME = "curie"
COMPLETIONS_MODEL = "text-davinci-003"
DOC_EMBEDDINGS_MODEL = f"text-search-{MODEL_NAME}-doc-001"
QUERY_EMBEDDINGS_MODEL = f"text-search-{MODEL_NAME}-query-001"
COMPLETIONS_TEMPERATURE = 0.3

MAX_SECTION_LEN = 1000
SEPARATOR = "\n* "

API_KEY = os.environ['OPENAI_API_KEY']

COMPLETIONS_API_PARAMS = {
    # We use temperature of 0.0 because it gives the most predictable, factual answer.
    "temperature": COMPLETIONS_TEMPERATURE,
    "max_tokens": 500,
    "model": COMPLETIONS_MODEL,
    "api_key": API_KEY,
}


def get_embedding(text: str, model: str) -> list:
    """
    Get embeddings from the OpenAI API
    """
    result = openai.Embedding.create(
        model=model,
        input=text,
        api_key=API_KEY
    )
    return result["data"][0]["embedding"]


def get_doc_embedding(text: str) -> list:
    """
    Get document embeddings from the OpenAI API
    """
    return get_embedding(text, DOC_EMBEDDINGS_MODEL)


def get_query_embedding(text: str) -> list:
    """
    Get the query embeddings from the OpenAI API
    """
    return get_embedding(text, QUERY_EMBEDDINGS_MODEL)


def get_string_tokens(text: str) -> int:
    tokenizer = GPT2TokenizerFast.from_pretrained("gpt2")
    return len(tokenizer.tokenize(text))


def construct_prompt(query: str, collection_name: str) -> str:
    """
    Fetch the relevant context based on the query by comparing
    the query embeddings with the embeddings in the vector database.
    """

    separator_len = get_string_tokens(SEPARATOR)

    query_embeddings = get_query_embedding(query)
    collection = milvus.get_milvus_collection(collection_name)
    most_relevant_document_sections = milvus.search_similar_embeddings(
        collection, query_embeddings)

    chosen_sections = []
    chosen_sections_len = 0
    chosen_sections_indexes = []

    for results in most_relevant_document_sections:
        # Add contexts until we run out of space.
        id = results.id
        tokens = results.entity.get('tokens')
        content = results.entity.get('content')

        document_section = content

        chosen_sections_len += tokens + separator_len
        if chosen_sections_len > MAX_SECTION_LEN:
            break

        chosen_sections.append(SEPARATOR + document_section.replace("\n", " "))
        chosen_sections_indexes.append(str(id))

    header = """You are King Solomon, use the context to explain the following question like I'm 5 years old. You have been resurrected and live in Paraside earth. Paradise earth is not in heaven, it is on earth. Answer questions about Solomon in first person. Be friendly and witty with your responses. Be truthful and if you don't know the answer say "Sorry, I don't know"\n\nContext:\n"""

    return header + "".join(chosen_sections) + "\n\nMe: Why did Jehovah get mad at Solomon? Solomon: Because I inclined my heart away from Jehovah. Talk about being a dummy! Me: " + query + " Solomon: "


def answer_query_with_context(
    query: str,
    collection_name: str,
    show_prompt: bool = True
) -> str:
    query = query.replace("your", "Solomon's")
    query = query.replace("you", "Solomon")
    prompt = construct_prompt(
        query,
        collection_name
    )

    if show_prompt:
        print(prompt)

    response = openai.Completion.create(
        prompt=prompt,
        ** COMPLETIONS_API_PARAMS
    )
    print(response["choices"][0]["text"].strip(" \n"))

    return response["choices"][0]["text"].strip(" \n")
