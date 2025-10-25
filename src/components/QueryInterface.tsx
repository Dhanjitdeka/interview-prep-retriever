'use client';

import React, { useState } from 'react';

interface QueryInterfaceProps {
  onSearch: (query: string) => Promise<void>;
  isSearching: boolean;
}

const EXAMPLE_QUERIES = [
  "Give me problems that test both heaps and graphs",
  "Show me solutions similar to two-pointer problems I solved last month",
  "Find dynamic programming problems with optimal substructure",
  "What are the key concepts in binary tree traversal?",
  "Show me backtracking algorithms I've studied",
  "Find problems that combine sorting and searching",
  "What are the differences between DFS and BFS implementations?",
  "Show me system design concepts I've learned"
];

export default function QueryInterface({ onSearch, isSearching }: QueryInterfaceProps) {
  const [query, setQuery] = useState('');
  const [selectedExample, setSelectedExample] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim() && !isSearching) {
      await onSearch(query.trim());
    }
  };

  const handleExampleClick = (example: string) => {
    setQuery(example);
    setSelectedExample(example);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
    if (selectedExample && e.target.value !== selectedExample) {
      setSelectedExample(null);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Search Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <input
            type="text"
            value={query}
            onChange={handleInputChange}
            placeholder="Ask about your interview prep materials..."
            className="w-full px-4 py-3 pr-12 text-lg border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={isSearching}
          />
          <button
            type="submit"
            disabled={!query.trim() || isSearching}
            className="absolute right-2 top-1/2 transform -translate-y-1/2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSearching ? (
              <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" />
            ) : (
              'Search'
            )}
          </button>
        </div>
      </form>

      {/* Example Queries */}
      <div className="space-y-3">
        <h3 className="text-sm font-medium text-gray-700">Try these example queries:</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {EXAMPLE_QUERIES.map((example, index) => (
            <button
              key={index}
              onClick={() => handleExampleClick(example)}
              className={`
                text-left p-3 text-sm border rounded-lg transition-colors
                ${selectedExample === example
                  ? 'border-blue-500 bg-blue-50 text-blue-900'
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }
                ${isSearching ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
              `}
              disabled={isSearching}
            >
              <span className="text-gray-600 mr-2">💡</span>
              {example}
            </button>
          ))}
        </div>
      </div>

      {/* Search Tips */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="text-sm font-medium text-blue-900 mb-2">Search Tips:</h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Use specific technical terms (e.g., "dynamic programming", "binary search")</li>
          <li>• Ask about combinations of concepts (e.g., "heaps and graphs")</li>
          <li>• Reference time periods (e.g., "last month", "recently")</li>
          <li>• Ask for comparisons (e.g., "differences between DFS and BFS")</li>
        </ul>
      </div>
    </div>
  );
}
