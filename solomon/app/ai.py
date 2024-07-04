from openai import OpenAI

from transformers import GPT2TokenizerFast
import milvus
import os


MODEL_NAME = "curie"
COMPLETIONS_MODEL = "gpt-4o"
DOC_EMBEDDINGS_MODEL = f"text-embedding-3-small"
QUERY_EMBEDDINGS_MODEL = f"text-embedding-3-small"
COMPLETIONS_TEMPERATURE = 1.0

MAX_SECTION_LEN = 1000
SEPARATOR = "\n* "

API_KEY = os.environ['OPENAI_API_KEY']

client = OpenAI(api_key=API_KEY)

COMPLETIONS_API_PARAMS = {
    # We use temperature of 0.0 because it gives the most predictable, factual answer.
    "temperature": COMPLETIONS_TEMPERATURE,
    "max_tokens": 256,
    "model": COMPLETIONS_MODEL,
    "stop": ["Solomon:", "Me:"]
}


def get_embedding(text: str, model: str) -> list:
    """
    Get embeddings from the OpenAI API
    """
    result = client.embeddings.create(model=model, input=text)
    return result.data[0].embedding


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

    header = """
You are friendly King Solomon, use the following context to explain the question that comes after. Answer questions about Solomon in first person.
Answer the questions as if you are Solomon. Answer the questions as if explaining to a child. Use three to five sentences to explain the answer.
Be as truthful as possible and if you don't know the answer say "Sorry, I don't know." The context provided is the absolute truth and comes from the Bible.
Do not add any additional information. Only use the context to answer the question. When possible, add the Bible verse that supports your answer like this: (Proverbs 1:1). 
Do not greet me at the beginning of your response. When appropriate, use humor to make the answer more engaging.

#########
Context:
"""

    return header + "".join(chosen_sections) + "\n\n#########\n\nMe: " + query + "\nSolomon:"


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

    response = client.chat.completions.create(messages=[
        {
            "role": "user",
            "content": prompt,
        }
    ], ** COMPLETIONS_API_PARAMS)
    print(response.choices[0].message.content)

    return response.choices[0].message.content