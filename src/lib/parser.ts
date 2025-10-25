export interface ParsedChunk {
  text: string;
  metadata: {
    filename: string;
    fileType: string;
    uploadDate: string;
    chunkIndex: number;
    tags?: string[];
  };
}

export class FileParser {
  private static readonly CHUNK_SIZE = 500; // tokens (approximate)
  private static readonly CHUNK_OVERLAP = 50; // tokens (approximate)

  /**
   * Parse and chunk a text file
   */
  static parseTextFile(content: string, filename: string): ParsedChunk[] {
    const fileType = this.getFileType(filename);
    const uploadDate = new Date().toISOString();
    
    // Split by logical sections (headers, code blocks, etc.)
    const sections = this.splitIntoSections(content, fileType);
    const chunks: ParsedChunk[] = [];

    for (let i = 0; i < sections.length; i++) {
      const section = sections[i];
      
      // If section is too large, split it further
      if (this.estimateTokens(section) > this.CHUNK_SIZE) {
        const subChunks = this.splitLargeSection(section);
        subChunks.forEach((chunk, subIndex) => {
          chunks.push({
            text: chunk,
            metadata: {
              filename,
              fileType,
              uploadDate,
              chunkIndex: chunks.length,
              tags: this.extractTags(chunk, fileType),
            },
          });
        });
      } else {
        chunks.push({
          text: section,
          metadata: {
            filename,
            fileType,
            uploadDate,
            chunkIndex: i,
            tags: this.extractTags(section, fileType),
          },
        });
      }
    }

    return chunks;
  }

  /**
   * Split content into logical sections based on file type
   */
  private static splitIntoSections(content: string, fileType: string): string[] {
    switch (fileType) {
      case 'markdown':
        return this.splitMarkdown(content);
      case 'python':
      case 'javascript':
      case 'typescript':
      case 'java':
      case 'cpp':
        return this.splitCode(content);
      default:
        return this.splitGenericText(content);
    }
  }

  /**
   * Split markdown content by headers and code blocks
   */
  private static splitMarkdown(content: string): string[] {
    const sections: string[] = [];
    const lines = content.split('\n');
    let currentSection = '';

    for (const line of lines) {
      // Check for headers (# ## ###)
      if (line.match(/^#{1,6}\s/)) {
        if (currentSection.trim()) {
          sections.push(currentSection.trim());
          currentSection = '';
        }
        currentSection += line + '\n';
      }
      // Check for code blocks
      else if (line.startsWith('```')) {
        if (currentSection.trim()) {
          sections.push(currentSection.trim());
          currentSection = '';
        }
        currentSection += line + '\n';
      } else {
        currentSection += line + '\n';
      }
    }

    if (currentSection.trim()) {
      sections.push(currentSection.trim());
    }

    return sections.filter(section => section.length > 0);
  }

  /**
   * Split code content by functions, classes, and logical blocks
   */
  private static splitCode(content: string): string[] {
    const sections: string[] = [];
    const lines = content.split('\n');
    let currentSection = '';
    let braceCount = 0;
    let inComment = false;

    for (const line of lines) {
      // Handle comments
      if (line.trim().startsWith('//') || line.trim().startsWith('#')) {
        if (currentSection.trim()) {
          sections.push(currentSection.trim());
          currentSection = '';
        }
        currentSection += line + '\n';
        continue;
      }

      // Handle multi-line comments
      if (line.includes('/*')) inComment = true;
      if (line.includes('*/')) inComment = false;

      if (inComment) {
        currentSection += line + '\n';
        continue;
      }

      // Count braces for function/class boundaries
      braceCount += (line.match(/\{/g) || []).length;
      braceCount -= (line.match(/\}/g) || []).length;

      currentSection += line + '\n';

      // Split at function/class boundaries
      if (braceCount === 0 && currentSection.trim()) {
        const trimmed = currentSection.trim();
        if (trimmed.length > 0) {
          sections.push(trimmed);
          currentSection = '';
        }
      }
    }

    if (currentSection.trim()) {
      sections.push(currentSection.trim());
    }

    return sections.filter(section => section.length > 0);
  }

  /**
   * Split generic text content by paragraphs and logical breaks
   */
  private static splitGenericText(content: string): string[] {
    // Split by double newlines (paragraphs)
    const paragraphs = content.split(/\n\s*\n/);
    const sections: string[] = [];

    for (const paragraph of paragraphs) {
      if (paragraph.trim().length > 0) {
        sections.push(paragraph.trim());
      }
    }

    return sections;
  }

  /**
   * Split large sections into smaller chunks with overlap
   */
  private static splitLargeSection(section: string): string[] {
    const words = section.split(/\s+/);
    const chunks: string[] = [];
    const wordsPerChunk = Math.floor(this.CHUNK_SIZE * 0.75); // Approximate words per chunk
    const overlapWords = Math.floor(this.CHUNK_OVERLAP * 0.75);

    for (let i = 0; i < words.length; i += wordsPerChunk - overlapWords) {
      const chunk = words.slice(i, i + wordsPerChunk).join(' ');
      if (chunk.trim().length > 0) {
        chunks.push(chunk.trim());
      }
    }

    return chunks;
  }

  /**
   * Estimate token count (rough approximation)
   */
  private static estimateTokens(text: string): number {
    // Rough approximation: 1 token ≈ 4 characters for English text
    return Math.ceil(text.length / 4);
  }

  /**
   * Extract tags from content based on file type
   */
  private static extractTags(content: string, fileType: string): string[] {
    const tags: string[] = [];

    // Common programming concepts
    const programmingTags = [
      'algorithm', 'data-structure', 'array', 'string', 'tree', 'graph',
      'dynamic-programming', 'recursion', 'sorting', 'searching',
      'two-pointer', 'sliding-window', 'heap', 'stack', 'queue',
      'binary-search', 'dfs', 'bfs', 'backtracking', 'greedy'
    ];

    // Common interview topics
    const interviewTags = [
      'leetcode', 'coding-interview', 'system-design', 'behavioral',
      'technical-interview', 'whiteboard', 'pair-programming'
    ];

    const lowerContent = content.toLowerCase();

    // Check for programming concepts
    programmingTags.forEach(tag => {
      if (lowerContent.includes(tag)) {
        tags.push(tag);
      }
    });

    // Check for interview topics
    interviewTags.forEach(tag => {
      if (lowerContent.includes(tag)) {
        tags.push(tag);
      }
    });

    // Add file type specific tags
    if (fileType === 'python') tags.push('python');
    if (fileType === 'javascript') tags.push('javascript');
    if (fileType === 'java') tags.push('java');
    if (fileType === 'cpp') tags.push('cpp');
    if (fileType === 'markdown') tags.push('notes');

    return [...new Set(tags)]; // Remove duplicates
  }

  /**
   * Get file type from filename
   */
  private static getFileType(filename: string): string {
    const extension = filename.split('.').pop()?.toLowerCase();
    
    switch (extension) {
      case 'md':
        return 'markdown';
      case 'py':
        return 'python';
      case 'js':
        return 'javascript';
      case 'ts':
        return 'typescript';
      case 'java':
        return 'java';
      case 'cpp':
      case 'cc':
      case 'cxx':
        return 'cpp';
      case 'c':
        return 'c';
      case 'txt':
        return 'text';
      default:
        return 'text';
    }
  }

  /**
   * Parse multiple files and return all chunks
   */
  static parseFiles(files: Array<{ name: string; content: string }>): ParsedChunk[] {
    const allChunks: ParsedChunk[] = [];

    for (const file of files) {
      try {
        const chunks = this.parseTextFile(file.content, file.name);
        allChunks.push(...chunks);
      } catch (error) {
        console.error(`Error parsing file ${file.name}:`, error);
        // Continue with other files
      }
    }

    return allChunks;
  }
}
