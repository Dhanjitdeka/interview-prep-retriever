'use client';

import React from 'react';

interface SearchResult {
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

interface QueryResponse {
  success: boolean;
  query: string;
  results: SearchResult[];
  synthesis: string;
  suggestions: string[];
  stats: {
    totalResults: number;
    searchTime: number;
  };
}

interface ResultsDisplayProps {
  response: QueryResponse | null;
  isLoading: boolean;
  error: string | null;
}

export default function ResultsDisplay({ response, isLoading, error }: ResultsDisplayProps) {
  if (isLoading) {
    return (
      <div className="w-full max-w-6xl mx-auto">
        <div className="flex items-center justify-center py-12">
          <div className="text-center space-y-4">
            <div className="animate-spin h-12 w-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto" />
            <p className="text-gray-600">Searching your documents...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full max-w-6xl mx-auto">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <div className="flex items-center space-x-3">
            <div className="text-red-600 text-xl">⚠️</div>
            <div>
              <h3 className="text-lg font-medium text-red-900">Search Error</h3>
              <p className="text-red-700 mt-1">{error}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!response) {
    return (
      <div className="w-full max-w-6xl mx-auto">
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-xl font-medium text-gray-900 mb-2">Ready to Search</h3>
          <p className="text-gray-600">
            Upload some documents and ask questions about your interview prep materials.
          </p>
        </div>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getFileTypeIcon = (fileType: string) => {
    switch (fileType) {
      case 'python': return '🐍';
      case 'javascript': return '🟨';
      case 'typescript': return '🔷';
      case 'java': return '☕';
      case 'cpp': return '⚡';
      case 'markdown': return '📝';
      case 'text': return '📄';
      default: return '📄';
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* Query Header */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-medium text-gray-900">Search Results</h2>
            <p className="text-sm text-gray-600 mt-1">
              Query: "{response.query}"
            </p>
          </div>
          <div className="text-sm text-gray-500">
            {response.stats.totalResults} result{response.stats.totalResults !== 1 ? 's' : ''}
          </div>
        </div>
      </div>

      {/* AI Synthesis */}
      {response.synthesis && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <div className="flex items-start space-x-3">
            <div className="text-blue-600 text-xl">🤖</div>
            <div className="flex-1">
              <h3 className="text-lg font-medium text-blue-900 mb-2">AI Analysis</h3>
              <p className="text-blue-800 leading-relaxed">{response.synthesis}</p>
            </div>
          </div>
        </div>
      )}

      {/* Search Results */}
      {response.results.length > 0 ? (
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-900">Relevant Content</h3>
          {response.results.map((result, index) => (
            <div
              key={result.id}
              className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{getFileTypeIcon(result.metadata.fileType)}</span>
                  <div>
                    <h4 className="font-medium text-gray-900">{result.metadata.filename}</h4>
                    <div className="flex items-center space-x-2 text-sm text-gray-500">
                      <span>Chunk {result.metadata.chunkIndex + 1}</span>
                      <span>•</span>
                      <span>{formatDate(result.metadata.uploadDate)}</span>
                      {result.metadata.tags && result.metadata.tags.length > 0 && (
                        <>
                          <span>•</span>
                          <span className="text-blue-600">
                            {result.metadata.tags.slice(0, 3).join(', ')}
                            {result.metadata.tags.length > 3 && '...'}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-500">Relevance:</span>
                  <span className="px-2 py-1 bg-green-100 text-green-800 text-sm rounded-full">
                    {(result.score * 100).toFixed(0)}%
                  </span>
                </div>
              </div>
              
              <div className="bg-gray-50 rounded-lg p-4">
                <pre className="whitespace-pre-wrap text-sm text-gray-800 font-mono leading-relaxed">
                  {result.text}
                </pre>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8">
          <div className="text-4xl mb-4">📭</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Results Found</h3>
          <p className="text-gray-600">
            Try uploading more documents or using different search terms.
          </p>
        </div>
      )}

      {/* Suggested Practice */}
      {response.suggestions && response.suggestions.length > 0 && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-6">
          <div className="flex items-start space-x-3">
            <div className="text-green-600 text-xl">💡</div>
            <div className="flex-1">
              <h3 className="text-lg font-medium text-green-900 mb-3">Suggested Practice</h3>
              <ul className="space-y-2">
                {response.suggestions.map((suggestion, index) => (
                  <li key={index} className="flex items-start space-x-2">
                    <span className="text-green-600 mt-1">•</span>
                    <span className="text-green-800">{suggestion}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
