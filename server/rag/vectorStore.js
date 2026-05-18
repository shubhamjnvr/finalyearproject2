/**
 * Vector Store for RAG Pipeline
 * Uses an in-memory vector store with cosine similarity search.
 * This replaces ChromaDB dependency for simpler local development.
 * For production, swap this with ChromaDB or FAISS.
 */

/**
 * Simple in-memory vector store with cosine similarity search.
 * No external dependencies required.
 */
class InMemoryVectorStore {
  constructor() {
    this.documents = [];
    this.isInitialized = false;
  }

  /**
   * Add documents with their embeddings to the store
   */
  async addDocuments(documents) {
    for (const doc of documents) {
      // Create a simple TF-IDF-like embedding using word frequencies
      const embedding = this.createSimpleEmbedding(doc.content);
      this.documents.push({
        content: doc.content,
        metadata: doc.metadata,
        embedding,
      });
    }
    this.isInitialized = true;
    console.log(`🗄️  Vector store initialized with ${this.documents.length} documents`);
  }

  /**
   * Search for similar documents using cosine similarity
   */
  async search(query, topK = 5) {
    if (!this.isInitialized || this.documents.length === 0) {
      return [];
    }

    const queryEmbedding = this.createSimpleEmbedding(query);

    // Calculate similarity scores
    const scored = this.documents.map((doc) => ({
      content: doc.content,
      metadata: doc.metadata,
      score: this.cosineSimilarity(queryEmbedding, doc.embedding),
    }));

    // Sort by score descending and return top K
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, topK);
  }

  /**
   * Create a simple bag-of-words embedding
   * For production, replace with proper sentence-transformer embeddings
   */
  createSimpleEmbedding(text) {
    const words = text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .split(/\s+/)
      .filter((w) => w.length > 2);

    // Build vocabulary-based vector
    const wordFreq = {};
    for (const word of words) {
      wordFreq[word] = (wordFreq[word] || 0) + 1;
    }

    // Normalize by total words
    const total = words.length || 1;
    for (const word in wordFreq) {
      wordFreq[word] /= total;
    }

    return wordFreq;
  }

  /**
   * Cosine similarity between two sparse vectors (word frequency maps)
   */
  cosineSimilarity(vecA, vecB) {
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    // Calculate dot product
    for (const key in vecA) {
      if (key in vecB) {
        dotProduct += vecA[key] * vecB[key];
      }
      normA += vecA[key] * vecA[key];
    }

    for (const key in vecB) {
      normB += vecB[key] * vecB[key];
    }

    normA = Math.sqrt(normA);
    normB = Math.sqrt(normB);

    if (normA === 0 || normB === 0) return 0;
    return dotProduct / (normA * normB);
  }

  /**
   * Get document count
   */
  get size() {
    return this.documents.length;
  }
}

// Singleton instance
const vectorStore = new InMemoryVectorStore();

export default vectorStore;
