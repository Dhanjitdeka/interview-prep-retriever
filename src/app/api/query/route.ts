import { NextRequest, NextResponse } from 'next/server';
import { OpenAIClient } from '@/lib/openai';
import { ChromaClient } from '@/lib/chroma';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { query, topK = 5 } = body;

    if (!query || typeof query !== 'string' || query.trim().length === 0) {
      return NextResponse.json(
        { error: 'Query is required and must be a non-empty string' },
        { status: 400 }
      );
    }

    if (topK < 1 || topK > 20) {
      return NextResponse.json(
        { error: 'topK must be between 1 and 20' },
        { status: 400 }
      );
    }

    // Search for similar documents
    const chromaClient = new ChromaClient();
    const searchResults = await chromaClient.searchSimilar(query.trim(), topK);

    if (searchResults.length === 0) {
      return NextResponse.json({
        success: true,
        query: query.trim(),
        results: [],
        synthesis: 'No relevant content found for your query.',
        suggestions: [
          'Try uploading more documents related to your topic',
          'Use more specific keywords in your search',
          'Check if your documents contain the information you\'re looking for'
        ],
        stats: {
          totalResults: 0,
          searchTime: 0,
        },
      });
    }

    // Generate synthesis and suggestions
    const synthesisResponse = await OpenAIClient.generateSynthesis(
      query.trim(),
      searchResults.map(result => ({
        text: result.text,
        filename: result.metadata.filename,
        score: result.score,
      }))
    );

    // Parse synthesis response
    const content = synthesisResponse.content;
    const synthesisMatch = content.match(/SYNTHESIS:\s*(.+?)(?=SUGGESTED PRACTICE:|$)/s);
    const suggestionsMatch = content.match(/SUGGESTED PRACTICE:\s*([\s\S]+)/);

    const synthesis = synthesisMatch ? synthesisMatch[1].trim() : 'Analysis completed successfully.';
    
    let suggestions: string[] = [];
    if (suggestionsMatch) {
      const suggestionsText = suggestionsMatch[1].trim();
      suggestions = suggestionsText
        .split(/\n/)
        .map(s => s.replace(/^\d+\.\s*/, '').trim())
        .filter(s => s.length > 0)
        .slice(0, 3); // Limit to 3 suggestions
    }

    // If no suggestions found, provide generic ones
    if (suggestions.length === 0) {
      suggestions = [
        'Review the retrieved content to understand the concepts better',
        'Practice implementing similar solutions',
        'Consider related problems that test the same concepts'
      ];
    }

    return NextResponse.json({
      success: true,
      query: query.trim(),
      results: searchResults.map(result => ({
        id: result.id,
        text: result.text,
        score: result.score,
        metadata: {
          filename: result.metadata.filename,
          fileType: result.metadata.fileType,
          uploadDate: result.metadata.uploadDate,
          chunkIndex: result.metadata.chunkIndex,
          tags: result.metadata.tags,
        },
      })),
      synthesis,
      suggestions,
      stats: {
        totalResults: searchResults.length,
        searchTime: Date.now(), // Could be more precise with actual timing
      },
    });

  } catch (error) {
    console.error('Query error:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'Query API endpoint - use POST to search',
    example: {
      method: 'POST',
      body: {
        query: 'Give me problems that test both heaps and graphs',
        topK: 5
      }
    }
  });
}
