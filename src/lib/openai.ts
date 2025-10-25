import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface EmbeddingResponse {
  embedding: number[];
  usage: {
    prompt_tokens: number;
    total_tokens: number;
  };
}

export interface ChatResponse {
  content: string;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export class OpenAIClient {
  /**
   * Generate embeddings for text using OpenAI's text-embedding-3-small model
   */
  static async generateEmbedding(text: string): Promise<EmbeddingResponse> {
    try {
      const response = await openai.embeddings.create({
        model: 'text-embedding-3-small',
        input: text,
      });

      return {
        embedding: response.data[0].embedding,
        usage: response.usage,
      };
    } catch (error) {
      console.error('Error generating embedding:', error);
      throw new Error('Failed to generate embedding');
    }
  }

  /**
   * Generate embeddings for multiple texts in batch
   */
  static async generateEmbeddings(texts: string[]): Promise<EmbeddingResponse[]> {
    try {
      const response = await openai.embeddings.create({
        model: 'text-embedding-3-small',
        input: texts,
      });

      return response.data.map((item, index) => ({
        embedding: item.embedding,
        usage: response.usage,
      }));
    } catch (error) {
      console.error('Error generating embeddings:', error);
      throw new Error('Failed to generate embeddings');
    }
  }

  /**
   * Generate a synthesis and suggestions based on query and retrieved chunks
   */
  static async generateSynthesis(
    query: string,
    chunks: Array<{ text: string; filename: string; score: number }>
  ): Promise<ChatResponse> {
    try {
      const chunksText = chunks
        .map((chunk, index) => `[${index + 1}] From ${chunk.filename} (relevance: ${chunk.score.toFixed(2)}):\n${chunk.text}`)
        .join('\n\n');

      const prompt = `You are an AI assistant helping with interview preparation. Based on the user's query and the retrieved relevant content, provide:

1. A concise synthesis (2-3 sentences) of the key findings
2. 2-3 specific practice problems or questions that would help reinforce this knowledge

User Query: "${query}"

Retrieved Content:
${chunksText}

Please format your response as:
SYNTHESIS: [Your synthesis here]

SUGGESTED PRACTICE:
1. [First practice problem/question]
2. [Second practice problem/question]
3. [Third practice problem/question]`;

      const response = await openai.chat.completions.create({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: 'You are an expert interview preparation assistant. Provide helpful, specific, and actionable advice based on the retrieved content.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        max_tokens: 500,
        temperature: 0.7,
      });

      return {
        content: response.choices[0].message.content || '',
        usage: response.usage,
      };
    } catch (error) {
      console.error('Error generating synthesis:', error);
      throw new Error('Failed to generate synthesis');
    }
  }
}
