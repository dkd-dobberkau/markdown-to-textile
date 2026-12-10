/**
 * Markdown to Textile converter
 */
class MarkdownToTextile {
  constructor() {
    this.rules = [
      // Headers
      { pattern: /^# (.+)$/gm, replacement: 'h1. $1\n' },
      { pattern: /^## (.+)$/gm, replacement: 'h2. $1\n' },
      { pattern: /^### (.+)$/gm, replacement: 'h3. $1\n' },
      { pattern: /^#### (.+)$/gm, replacement: 'h4. $1\n' },
      { pattern: /^##### (.+)$/gm, replacement: 'h5. $1\n' },
      { pattern: /^###### (.+)$/gm, replacement: 'h6. $1\n' },
      
      // Emphasis (bold uses placeholder \x00 to prevent italic re-matching)
      { pattern: /\*\*([^*]+)\*\*/g, replacement: '\x00$1\x00' },  // Bold -> placeholder
      { pattern: /__([^_]+)__/g, replacement: '\x00$1\x00' },      // Bold (alternate) -> placeholder
      { pattern: /(?<!\*)\*(?!\*)([^*]+?)(?<!\*)\*(?!\*)/g, replacement: '_$1_' },  // Italic
      { pattern: /(?<!_)_(?!_)([^_]+?)(?<!_)_(?!_)/g, replacement: '_$1_' },        // Italic (alternate)
      { pattern: /\x00([^\x00]+)\x00/g, replacement: '*$1*' },     // Placeholder -> Textile bold

      // Task lists (must come before general lists)
      { pattern: /^([ \t]*)[-*] \[x\] (.+)$/gmi, replacement: (match, indent, text) => {
        const level = Math.floor(indent.length / 2) + 1;
        return '*'.repeat(level) + ' {color:green}(/){color} ' + text;
      }},
      { pattern: /^([ \t]*)[-*] \[ \] (.+)$/gm, replacement: (match, indent, text) => {
        const level = Math.floor(indent.length / 2) + 1;
        return '*'.repeat(level) + ' {color:red}(x){color} ' + text;
      }},

      // Lists (nested + flat)
      { pattern: /^([ \t]*)[-*] (.+)$/gm, replacement: (match, indent, text) => {
        const level = Math.floor(indent.length / 2) + 1;
        return '*'.repeat(level) + ' ' + text;
      }},
      { pattern: /^([ \t]*)(\d+)\. (.+)$/gm, replacement: (match, indent, num, text) => {
        const level = Math.floor(indent.length / 2) + 1;
        return '#'.repeat(level) + ' ' + text;
      }},

      // Images (must come before links so ![alt](url) is not matched as link)
      { pattern: /!\[([^\]]*)\]\(([^)]+)\)/g, replacement: '!$2($1)!' },

      // Links
      { pattern: /\[([^\]]+)\]\(([^)]+)\)/g, replacement: '"$1":$2' },
      
      // Code blocks (must come before inline code)
      { pattern: /```(\w+)?\n([\s\S]+?)\n```/gm, replacement: function(match, lang, code) {
        if (lang) {
          return `bc(${lang}). ${code.trim()}\n`;
        } else {
          return `bc. ${code.trim()}\n`;
        }
      }},

      // Inline code
      { pattern: /`([^`]+)`/g, replacement: '@$1@' },
      
      // Blockquotes (nested: >> -> bq.. with depth, single: > -> bq.)
      { pattern: /^(>{2,}) (.+)$/gm, replacement: (match, arrows, text) => {
        return 'bq(' + arrows.length + '). ' + text;
      }},
      { pattern: /^> (.+)$/gm, replacement: 'bq. $1' },

      // Footnotes
      { pattern: /\[\^(\d+)\]:\s*(.+)$/gm, replacement: 'fn$1. $2' },
      { pattern: /\[\^(\d+)\]/g, replacement: '[$1]' },

      // Definition lists
      { pattern: /^([^\n]+)\n: (.+)$/gm, replacement: '- $1 := $2' },

      // Horizontal rule
      { pattern: /^---$/gm, replacement: '---' },

      // Strikethrough
      { pattern: /~~(.+?)~~/g, replacement: '-$1-' },
      
      // Tables - match consecutive lines starting and ending with |
      // (keep the trailing newline the pattern consumed, so the next line stays separate)
      { pattern: /(?:^\|.+\|$\n?)+/gm, replacement: (match) =>
        this.convertTable(match) + (match.endsWith('\n') ? '\n' : '') },
    ];
  }
  
  /**
   * Convert markdown table to textile format
   * @param {string} markdownTable - The markdown table text
   * @return {string} - The converted textile table
   */
  convertTable(markdownTable) {
    const lines = markdownTable.trim().split('\n').filter(line => line.trim());
    
    if (lines.length < 2) {
      // Not a proper table, return as-is
      return markdownTable;
    }
    
    const headerRow = lines[0];
    let dataStartIndex = 1;
    let alignments = [];
    
    // Check if second line is a separator (e.g. |------|:----:|-----:|)
    if (lines[1] && /^\|[\s\-\:\|]+\|$/.test(lines[1])) {
      const separatorRow = lines[1];
      dataStartIndex = 2;
      
      // Parse alignment from separator
      alignments = separatorRow.split('|').slice(1, -1).map(sep => {
        const trimmed = sep.trim();
        if (trimmed.startsWith(':') && trimmed.endsWith(':')) return 'center';
        if (trimmed.endsWith(':')) return 'right';
        return 'left'; // default
      });
    }
    
    const dataRows = lines.slice(dataStartIndex);
    
    // Parse header
    const headers = headerRow.split('|').slice(1, -1).map(h => h.trim());
    
    // If no alignments parsed, default to left
    if (alignments.length === 0) {
      alignments = headers.map(() => 'left');
    }
    
    let result = '';
    
    // Header row with textile formatting
    result += '|' + headers.map((header, i) => {
      const align = alignments[i] || 'left';
      if (align === 'center') return `=. ${header}`;
      if (align === 'right') return `>. ${header}`;
      return `_. ${header}`; // left-aligned header
    }).join('|') + '|\n';
    
    // Data rows
    dataRows.forEach(row => {
      if (row.trim()) {
        const cells = row.split('|').slice(1, -1).map(c => c.trim());
        result += '|' + cells.map((cell, i) => {
          const align = alignments[i] || 'left';
          if (align === 'center') return `=. ${cell}`;
          if (align === 'right') return `>. ${cell}`;
          return cell; // left-aligned (default)
        }).join('|') + '|\n';
      }
    });
    
    return result.trim();
  }
  
  /**
   * Maximum input length to prevent ReDoS / excessive processing
   */
  static MAX_INPUT_LENGTH = 500000;

  /**
   * Convert Markdown text to Textile
   * @param {string} markdownText - The markdown text to convert
   * @return {string} - The converted textile text
   * @throws {Error} If input is not a string or exceeds size limit
   */
  convert(markdownText) {
    if (typeof markdownText !== 'string') {
      throw new Error('Input must be a string');
    }

    if (markdownText.length > MarkdownToTextile.MAX_INPUT_LENGTH) {
      throw new Error(`Input exceeds maximum length of ${MarkdownToTextile.MAX_INPUT_LENGTH} characters`);
    }

    let textileText = markdownText;

    // Apply each conversion rule
    this.rules.forEach(rule => {
      textileText = textileText.replace(rule.pattern, rule.replacement);
    });

    return this.separateBlocks(textileText);
  }

  /**
   * Classify a converted Textile line by its block type.
   * @param {string} line - A single line of Textile output
   * @return {string} - One of: blank, heading, list, quote, code, table,
   *                    footnote, definition, text
   */
  static blockType(line) {
    if (line.trim() === '') return 'blank';
    if (/^h[1-6]\. /.test(line)) return 'heading';
    if (/^[*#]+ /.test(line)) return 'list';
    if (/^bq(\(\d+\))?\. /.test(line)) return 'quote';
    if (/^bc(\([^)]*\))?\. /.test(line)) return 'code';
    if (/^\|.*\|\s*$/.test(line)) return 'table';
    if (/^fn\d+\. /.test(line)) return 'footnote';
    if (/^- .+ := /.test(line)) return 'definition';
    return 'text';
  }

  /**
   * Block types where every line is its own block. Two adjacent lines of
   * these types still need a blank line between them, otherwise Textile
   * merges the second line into the first block.
   */
  static SINGLE_LINE_BLOCKS = ['heading', 'quote', 'footnote'];

  /**
   * Ensure Textile block elements are surrounded by blank lines.
   *
   * Textile only recognises headings, lists, quotes, code blocks, tables
   * and footnotes when they start a new paragraph. Markdown does not need
   * the blank line, so converted text like "Intro\n* item\nNext" would
   * render as one paragraph. Consecutive list items, table rows and
   * definition lines stay together; the lines of a code block are never
   * split. Runs of blank lines are collapsed to one.
   *
   * @param {string} textile - Converted Textile text
   * @return {string} - Textile text with blank lines between blocks
   */
  separateBlocks(textile) {
    const output = [];
    let previousType = 'blank';
    let insideCodeBlock = false;

    textile.split('\n').forEach(line => {
      let type = MarkdownToTextile.blockType(line);

      // Lines after "bc." belong to the code block until the next blank line
      if (insideCodeBlock && type !== 'blank') {
        output.push(line);
        return;
      }
      insideCodeBlock = type === 'code';

      if (type === 'blank') {
        if (previousType !== 'blank') output.push('');
        previousType = 'blank';
        return;
      }

      const needsSeparator = previousType !== 'blank' && (
        type !== previousType ||
        MarkdownToTextile.SINGLE_LINE_BLOCKS.includes(type)
      );
      if (needsSeparator) output.push('');

      output.push(line);
      previousType = type;
    });

    return output.join('\n');
  }
}

// If running in a browser environment, attach to window
if (typeof window !== 'undefined') {
  window.MarkdownToTextile = MarkdownToTextile;
}

// If in Node.js environment, export the class
if (typeof module !== 'undefined' && module.exports) {
  module.exports = MarkdownToTextile;
}
