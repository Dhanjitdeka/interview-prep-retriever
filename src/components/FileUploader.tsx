'use client';

import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';

interface FileUploaderProps {
  onUpload: (files: File[]) => Promise<void>;
  isUploading: boolean;
}

interface UploadProgress {
  filename: string;
  status: 'uploading' | 'success' | 'error';
  message?: string;
}

export default function FileUploader({ onUpload, isUploading }: FileUploaderProps) {
  const [uploadProgress, setUploadProgress] = useState<UploadProgress[]>([]);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;

    // Initialize progress tracking
    const progress: UploadProgress[] = acceptedFiles.map(file => ({
      filename: file.name,
      status: 'uploading',
      message: 'Processing...',
    }));
    setUploadProgress(progress);

    try {
      await onUpload(acceptedFiles);
      
      // Update progress to success
      setUploadProgress(prev => 
        prev.map(p => ({ ...p, status: 'success', message: 'Uploaded successfully' }))
      );
    } catch (error) {
      // Update progress to error
      setUploadProgress(prev => 
        prev.map(p => ({ 
          ...p, 
          status: 'error', 
          message: error instanceof Error ? error.message : 'Upload failed' 
        }))
      );
    }
  }, [onUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/plain': ['.txt'],
      'text/markdown': ['.md'],
      'application/json': ['.json'],
      'text/x-python': ['.py'],
      'text/x-java-source': ['.java'],
      'text/x-c': ['.c'],
      'text/x-c++': ['.cpp'],
      'application/javascript': ['.js'],
      'application/typescript': ['.ts'],
    },
    multiple: true,
    disabled: isUploading,
  });

  const clearProgress = () => {
    setUploadProgress([]);
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div
        {...getRootProps()}
        className={`
          border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
          ${isDragActive 
            ? 'border-blue-500 bg-blue-50' 
            : 'border-gray-300 hover:border-gray-400'
          }
          ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <input {...getInputProps()} />
        <div className="space-y-4">
          <div className="text-6xl">📁</div>
          <div>
            <p className="text-lg font-medium text-gray-900">
              {isDragActive ? 'Drop files here' : 'Drag & drop files here'}
            </p>
            <p className="text-sm text-gray-500 mt-2">
              or click to select files
            </p>
          </div>
          <div className="text-xs text-gray-400">
            Supports: .txt, .md, .py, .java, .cpp, .c, .js, .ts, .json
          </div>
        </div>
      </div>

      {uploadProgress.length > 0 && (
        <div className="mt-6 space-y-2">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-medium text-gray-900">Upload Progress</h3>
            <button
              onClick={clearProgress}
              className="text-xs text-gray-500 hover:text-gray-700"
            >
              Clear
            </button>
          </div>
          <div className="space-y-1">
            {uploadProgress.map((progress, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-2 bg-gray-50 rounded text-sm"
              >
                <span className="font-mono text-xs truncate flex-1 mr-2">
                  {progress.filename}
                </span>
                <div className="flex items-center space-x-2">
                  {progress.status === 'uploading' && (
                    <div className="animate-spin h-4 w-4 border-2 border-blue-500 border-t-transparent rounded-full" />
                  )}
                  {progress.status === 'success' && (
                    <span className="text-green-600">✓</span>
                  )}
                  {progress.status === 'error' && (
                    <span className="text-red-600">✗</span>
                  )}
                  <span className={`text-xs ${
                    progress.status === 'success' ? 'text-green-600' :
                    progress.status === 'error' ? 'text-red-600' :
                    'text-blue-600'
                  }`}>
                    {progress.message}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
