from pymilvus import connections, Collection


def get_milvus_collection(collection_name: str) -> Collection:
    """
    Opens a connection to the vector database
    """
    collection = Collection(name=collection_name)
    collection.load()
    return collection


def search_similar_embeddings(collection: Collection, embeddings: list) -> list:
    """
    Search milvus for similar embeddings
    """
    search_params = {
        "metric_type": "L2",
        "params": {"nprobe": 10}, "offset": 5
    }
    results = collection.search(
        data=[embeddings],
        anns_field="embeddings",
        param=search_params,
        limit=10,
        expr=None,
        consistency_level="Strong",
        output_fields=["content", "tokens"]
    )

    return results[0]
