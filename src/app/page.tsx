'use client';

import React, { useState } from 'react';
import FileUploader from '@/components/FileUploader';
import QueryInterface from '@/components/QueryInterface';
import ResultsDisplay from '@/components/ResultsDisplay';

interface QueryResponse {
  success: boolean;
  query: string;
  results: Array<{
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
  }>;
  synthesis: string;
  suggestions: string[];
  stats: {
    totalResults: number;
    searchTime: number;
  };
}

export default function Home() {
  const [isUploading, setIsUploading] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchResponse, setSearchResponse] = useState<QueryResponse | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [collectionStats, setCollectionStats] = useState<{ count: number } | null>(null);

  const handleFileUpload = async (files: File[]) => {
    setIsUploading(true);
    setSearchError(null);

    try {
      const formData = new FormData();
      files.forEach(file => {
        formData.append('files', file);
      });

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Upload failed');
      }

      // Update collection stats
      setCollectionStats({
        count: result.stats.totalDocuments,
      });

      console.log('Upload successful:', result);
    } catch (error) {
      console.error('Upload error:', error);
      setSearchError(error instanceof Error ? error.message : 'Upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSearch = async (query: string) => {
    setIsSearching(true);
    setSearchError(null);
    setSearchResponse(null);

    try {
      const response = await fetch('/api/query', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query, topK: 5 }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Search failed');
      }

      setSearchResponse(result);
    } catch (error) {
      console.error('Search error:', error);
      setSearchError(error instanceof Error ? error.message : 'Search failed');
    } finally {
      setIsSearching(false);
    }
  };

  const loadCollectionStats = async () => {
    try {
      const response = await fetch('/api/upload');
      const result = await response.json();
      
      if (response.ok) {
        setCollectionStats(result.stats);
      }
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  // Load stats on component mount
  React.useEffect(() => {
    loadCollectionStats();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Interview Prep Retriever
              </h1>
              <p className="text-gray-600 mt-1">
                Upload your notes, solutions, and articles. Ask natural language questions.
              </p>
            </div>
            {collectionStats && (
              <div className="text-sm text-gray-500">
                {collectionStats.count} documents indexed
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-12">
          {/* File Upload Section */}
          <section>
            <div className="text-center mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                Upload Your Documents
              </h2>
              <p className="text-gray-600">
                Upload your notes, LeetCode solutions, articles, and mock interview transcripts.
              </p>
            </div>
            <FileUploader onUpload={handleFileUpload} isUploading={isUploading} />
          </section>

          {/* Search Section */}
          <section>
            <div className="text-center mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                Search Your Knowledge Base
              </h2>
              <p className="text-gray-600">
                Ask natural language questions about your uploaded content.
              </p>
            </div>
            <QueryInterface onSearch={handleSearch} isSearching={isSearching} />
          </section>

          {/* Results Section */}
          <section>
            <ResultsDisplay 
              response={searchResponse} 
              isLoading={isSearching} 
              error={searchError} 
            />
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-500 text-sm">
            <p>
              Powered by OpenAI Embeddings API and Chroma vector database.
            </p>
            <p className="mt-2">
              Upload your interview prep materials and get intelligent search results.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}