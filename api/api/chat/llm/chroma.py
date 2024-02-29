import chromadb


def get_collection():
    chroma_client = chromadb.PersistentClient(path="./data")
    sentence_transformer_ef = (
        chromadb.utils.embedding_functions.SentenceTransformerEmbeddingFunction(
            model_name="intfloat/multilingual-e5-large"
        )
    )

    collection = chroma_client.get_or_create_collection(
        "retrievals",
        metadata={"hnsw:space": "cosine"},
        embedding_function=sentence_transformer_ef,
    )
    chroma_client.heartbeat()
    return collection
