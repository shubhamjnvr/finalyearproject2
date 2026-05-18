/**
 * RAG Chain
 * Complete Retrieval-Augmented Generation pipeline.
 * 1. Loads documents on startup
 * 2. Stores chunks in vector store
 * 3. Retrieves relevant chunks for queries
 * 4. Generates context-aware responses using Gemini AI
 */
import { loadAllDocuments } from './documentLoader.js';
import vectorStore from './vectorStore.js';
import { generateResponse } from '../services/aiService.js';

let isInitialized = false;

/**
 * Initialize the RAG pipeline — load documents into vector store
 */
export const initializeRAG = async () => {
  try {
    const documents = loadAllDocuments();
    await vectorStore.addDocuments(documents);
    isInitialized = true;
    console.log('✅ RAG pipeline initialized successfully');
  } catch (error) {
    console.error('❌ RAG initialization error:', error.message);
    isInitialized = false;
  }
};

/**
 * Query the RAG pipeline
 * @param {string} query - User's question
 * @param {string} companyFilter - Optional company name to filter results
 * @returns {Object} - { answer, sources }
 */
export const queryRAG = async (query, companyFilter = null) => {
  if (!isInitialized) {
    await initializeRAG();
  }

  // Step 1: Retrieve relevant documents
  let results = await vectorStore.search(query, 8);

  // Step 2: Apply company filter if specified
  if (companyFilter) {
    const filtered = results.filter(
      (r) => r.metadata.company.toLowerCase() === companyFilter.toLowerCase()
    );
    // Use filtered results if we got enough, otherwise keep all
    if (filtered.length >= 2) {
      results = filtered;
    }
  }

  // Step 3: Build context from retrieved documents
  const context = results
    .slice(0, 5)
    .map((r) => r.content)
    .join('\n\n---\n\n');

  const sources = [...new Set(results.slice(0, 5).map((r) => `${r.metadata.company} - ${r.metadata.topic}`))];

  // Step 4: Generate answer using context + LLM
  const systemPrompt = `You are a helpful placement preparation assistant. Answer the student's question using ONLY the context provided below. If the context doesn't contain enough information, say so and provide general guidance.

Be specific, structured, and helpful. Use bullet points and formatting where appropriate.

Context from company documents:
${context}

---

Student's Question: ${query}

Provide a helpful, detailed answer:`;

  const answer = await generateResponse(systemPrompt);

  return {
    answer,
    sources,
    documentsRetrieved: results.length,
  };
};

export default { initializeRAG, queryRAG };
