import { ChromaApi, OpenAIEmbeddingFunction } from 'chromadb';

export interface DocumentChunk {
  id: string;
  text: string;
  embedding: number[];
  metadata: {
    filename: string;
    fileType: string;
    uploadDate: string;
    chunkIndex: number;
    tags?: string[];
  };
}

export interface SearchResult {
  id: string;
  text: string;
  score: number;
  metadata: {
    filename: string;
    fileType: string;
    uploadDate: string;
    chunkIndex: number;
    tags?: string[];
  };
}

export class ChromaClient {
  private client: ChromaApi;
  private collectionName = 'interview_prep_documents';
  private embeddingFunction: OpenAIEmbeddingFunction;

  constructor() {
    this.client = new ChromaApi({
      path: './chroma_db', // Local storage path
    });
    
    this.embeddingFunction = new OpenAIEmbeddingFunction({
      openai_api_key: process.env.OPENAI_API_KEY!,
    });
  }

  /**
   * Initialize the collection if it doesn't exist
   */
  async initializeCollection(): Promise<void> {
    try {
      await this.client.getCollection({
        name: this.collectionName,
        embeddingFunction: this.embeddingFunction,
      });
    } catch (error) {
      // Collection doesn't exist, create it
      await this.client.createCollection({
        name: this.collectionName,
        embeddingFunction: this.embeddingFunction,
        metadata: {
          description: 'Interview preparation documents and solutions',
        },
      });
    }
  }

  /**
   * Add documents to the collection
   */
  async addDocuments(chunks: DocumentChunk[]): Promise<void> {
    try {
      await this.initializeCollection();
      
      const collection = await this.client.getCollection({
        name: this.collectionName,
        embeddingFunction: this.embeddingFunction,
      });

      const ids = chunks.map(chunk => chunk.id);
      const texts = chunks.map(chunk => chunk.text);
      const embeddings = chunks.map(chunk => chunk.embedding);
      const metadatas = chunks.map(chunk => chunk.metadata);

      await collection.add({
        ids,
        documents: texts,
        embeddings,
        metadatas,
      });
    } catch (error) {
      console.error('Error adding documents to Chroma:', error);
      throw new Error('Failed to add documents to vector database');
    }
  }

  /**
   * Search for similar documents
   */
  async searchSimilar(
    query: string,
    topK: number = 5
  ): Promise<SearchResult[]> {
    try {
      await this.initializeCollection();
      
      const collection = await this.client.getCollection({
        name: this.collectionName,
        embeddingFunction: this.embeddingFunction,
      });

      const results = await collection.query({
        queryTexts: [query],
        nResults: topK,
      });

      if (!results.documents || !results.documents[0]) {
        return [];
      }

      const searchResults: SearchResult[] = [];
      const documents = results.documents[0];
      const metadatas = results.metadatas?.[0] || [];
      const distances = results.distances?.[0] || [];
      const ids = results.ids?.[0] || [];

      for (let i = 0; i < documents.length; i++) {
        const score = distances[i] ? 1 - distances[i] : 0; // Convert distance to similarity score
        
        searchResults.push({
          id: ids[i] || `chunk_${i}`,
          text: documents[i],
          score,
          metadata: {
            filename: metadatas[i]?.filename || 'unknown',
            fileType: metadatas[i]?.fileType || 'text',
            uploadDate: metadatas[i]?.uploadDate || new Date().toISOString(),
            chunkIndex: metadatas[i]?.chunkIndex || 0,
            tags: metadatas[i]?.tags || [],
          },
        });
      }

      return searchResults;
    } catch (error) {
      console.error('Error searching in Chroma:', error);
      throw new Error('Failed to search documents');
    }
  }

  /**
   * Get collection statistics
   */
  async getCollectionStats(): Promise<{ count: number }> {
    try {
      await this.initializeCollection();
      
      const collection = await this.client.getCollection({
        name: this.collectionName,
        embeddingFunction: this.embeddingFunction,
      });

      const count = await collection.count();
      return { count };
    } catch (error) {
      console.error('Error getting collection stats:', error);
      return { count: 0 };
    }
  }

  /**
   * Delete all documents from the collection
   */
  async clearCollection(): Promise<void> {
    try {
      await this.initializeCollection();
      
      const collection = await this.client.getCollection({
        name: this.collectionName,
        embeddingFunction: this.embeddingFunction,
      });

      // Get all document IDs and delete them
      const allDocs = await collection.get();
      if (allDocs.ids && allDocs.ids.length > 0) {
        await collection.delete({
          ids: allDocs.ids,
        });
      }
    } catch (error) {
      console.error('Error clearing collection:', error);
      throw new Error('Failed to clear collection');
    }
  }
}
