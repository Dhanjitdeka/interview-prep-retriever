import { NextRequest, NextResponse } from 'next/server';
import { FileParser } from '@/lib/parser';
import { OpenAIClient } from '@/lib/openai';
import { ChromaClient } from '@/lib/chroma';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const files = formData.getAll('files') as File[];

    if (!files || files.length === 0) {
      return NextResponse.json(
        { error: 'No files provided' },
        { status: 400 }
      );
    }

    // Validate file types
    const allowedTypes = [
      'text/plain',
      'text/markdown',
      'application/json',
      'text/x-python',
      'text/x-java-source',
      'text/x-c',
      'text/x-c++',
      'application/javascript',
      'application/typescript',
    ];

    const allowedExtensions = ['.txt', '.md', '.py', '.java', '.cpp', '.c', '.js', '.ts', '.json'];

    const validFiles: File[] = [];
    const invalidFiles: string[] = [];

    for (const file of files) {
      const isValidType = allowedTypes.includes(file.type) || 
                         allowedExtensions.some(ext => file.name.toLowerCase().endsWith(ext));
      
      if (isValidType) {
        validFiles.push(file);
      } else {
        invalidFiles.push(file.name);
      }
    }

    if (validFiles.length === 0) {
      return NextResponse.json(
        { 
          error: 'No valid files provided',
          invalidFiles 
        },
        { status: 400 }
      );
    }

    // Parse files
    const parsedFiles: Array<{ name: string; content: string }> = [];
    
    for (const file of validFiles) {
      try {
        const content = await file.text();
        parsedFiles.push({
          name: file.name,
          content,
        });
      } catch (error) {
        console.error(`Error reading file ${file.name}:`, error);
        invalidFiles.push(file.name);
      }
    }

    if (parsedFiles.length === 0) {
      return NextResponse.json(
        { 
          error: 'Failed to read any files',
          invalidFiles 
        },
        { status: 400 }
      );
    }

    // Parse and chunk content
    const chunks = FileParser.parseFiles(parsedFiles);
    
    if (chunks.length === 0) {
      return NextResponse.json(
        { error: 'No content found in files' },
        { status: 400 }
      );
    }

    // Generate embeddings
    const texts = chunks.map(chunk => chunk.text);
    const embeddings = await OpenAIClient.generateEmbeddings(texts);

    // Prepare documents for Chroma
    const documents = chunks.map((chunk, index) => ({
      id: `${chunk.metadata.filename}_${chunk.metadata.chunkIndex}_${Date.now()}`,
      text: chunk.text,
      embedding: embeddings[index].embedding,
      metadata: chunk.metadata,
    }));

    // Store in Chroma
    const chromaClient = new ChromaClient();
    await chromaClient.addDocuments(documents);

    // Get collection stats
    const stats = await chromaClient.getCollectionStats();

    return NextResponse.json({
      success: true,
      message: `Successfully processed ${parsedFiles.length} files`,
      stats: {
        totalDocuments: stats.count,
        chunksProcessed: chunks.length,
        filesProcessed: parsedFiles.length,
      },
      invalidFiles: invalidFiles.length > 0 ? invalidFiles : undefined,
    });

  } catch (error) {
    console.error('Upload error:', error);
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
  try {
    const chromaClient = new ChromaClient();
    const stats = await chromaClient.getCollectionStats();
    
    return NextResponse.json({
      success: true,
      stats,
    });
  } catch (error) {
    console.error('Stats error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to get collection stats',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
