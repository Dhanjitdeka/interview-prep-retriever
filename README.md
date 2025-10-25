# Interview Prep Context Retriever

A web application that uses OpenAI's Embeddings API to create a semantic search system for your interview preparation materials. Upload your notes, LeetCode solutions, articles, and mock interview transcripts, then ask natural language questions to find relevant content.

## Features

- **File Upload**: Support for text files, markdown, code files (.py, .java, .cpp, .js, .ts), and more
- **Semantic Search**: Ask natural language questions like "Give me problems that test both heaps and graphs"
- **AI Synthesis**: Get AI-generated summaries and practice suggestions based on your content
- **Vector Database**: Uses Chroma for local vector storage and similarity search
- **Modern UI**: Built with Next.js 14, TypeScript, and Tailwind CSS

## Tech Stack

- **Frontend/Backend**: Next.js 14 (App Router)
- **Vector Database**: Chroma (embedded, no external service needed)
- **Embeddings**: OpenAI Embeddings API (text-embedding-3-small)
- **Language**: TypeScript
- **Styling**: Tailwind CSS

## Setup

1. **Clone and install dependencies**:
   ```bash
   cd interview-prep-retriever
   npm install
   ```

2. **Set up environment variables**:
   ```bash
   cp .env.example .env.local
   ```
   
   Edit `.env.local` and add your OpenAI API key:
   ```
   OPENAI_API_KEY=your_openai_api_key_here
   ```

3. **Run the development server**:
   ```bash
   npm run dev
   ```

4. **Open your browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

## Usage

1. **Upload Documents**: Drag and drop your files (notes, solutions, articles) into the upload area
2. **Search**: Use the search interface to ask questions about your content
3. **Get Results**: View relevant passages, AI synthesis, and practice suggestions

## Example Queries

- "Give me problems that test both heaps and graphs"
- "Show me solutions similar to two-pointer problems I solved last month"
- "Find dynamic programming problems with optimal substructure"
- "What are the key concepts in binary tree traversal?"
- "Show me backtracking algorithms I've studied"

## File Types Supported

- Text files (.txt)
- Markdown (.md)
- Python (.py)
- Java (.java)
- C++ (.cpp)
- JavaScript (.js)
- TypeScript (.ts)
- JSON (.json)

## API Endpoints

- `POST /api/upload` - Upload and process files
- `GET /api/upload` - Get collection statistics
- `POST /api/query` - Search documents
- `GET /api/query` - API documentation

## Architecture

The application uses a chunking strategy to break documents into semantic sections (~500 tokens) with overlap to preserve context. Each chunk is embedded using OpenAI's API and stored in a local Chroma vector database. When you search, your query is embedded and compared against all stored chunks to find the most relevant content.

## Development

- The vector database is stored locally in `./chroma_db`
- All embeddings are generated using OpenAI's `text-embedding-3-small` model
- AI synthesis is generated using GPT-4
- The app is designed for local development and can be easily deployed

## License

MIT