import type { FileData, SupportedLanguage } from '../types';
import { isPDFFile, extractPDFText } from './pdfExtractor';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

const EXTENSION_MAP: Record<string, SupportedLanguage> = {
  js: 'javascript',
  jsx: 'javascript',
  ts: 'typescript',
  tsx: 'typescript',
  py: 'python',
  java: 'java',
  css: 'css',
  scss: 'css',
  less: 'css',
  html: 'html',
  htm: 'html',
  json: 'json',
  xml: 'xml',
  svg: 'xml',
  md: 'markdown',
  mdx: 'markdown',
  yaml: 'yaml',
  yml: 'yaml',
  sql: 'sql',
  txt: 'plaintext',
};

export function detectLanguage(filename: string): SupportedLanguage {
  const ext = filename.split('.').pop()?.toLowerCase() || '';
  return EXTENSION_MAP[ext] || 'plaintext';
}

export async function readFileAsText(file: File): Promise<FileData> {
  if (file.size > MAX_FILE_SIZE) {
    throw new Error(`File "${file.name}" exceeds the 10MB size limit.`);
  }

  // Handle PDF files — extract text instead of reading raw binary
  if (isPDFFile(file)) {
    const content = await extractPDFText(file);
    if (!content.trim()) {
      throw new Error(
        `Could not extract text from "${file.name}". The PDF may be scanned/image-based.`
      );
    }
    return {
      name: file.name,
      content,
      size: file.size,
      type: 'application/pdf',
      lastModified: file.lastModified,
      language: 'plaintext',
    };
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const content = reader.result as string;
      resolve({
        name: file.name,
        content,
        size: file.size,
        type: file.type || 'text/plain',
        lastModified: file.lastModified,
        language: detectLanguage(file.name),
      });
    };

    reader.onerror = () => reject(new Error(`Failed to read file "${file.name}".`));
    reader.readAsText(file);
  });
}

export async function readFileAsDataURL(file: File): Promise<string> {
  if (file.size > MAX_FILE_SIZE) {
    throw new Error(`File "${file.name}" exceeds the 10MB size limit.`);
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error(`Failed to read file "${file.name}".`));
    reader.readAsDataURL(file);
  });
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(i > 0 ? 1 : 0)} ${units[i]}`;
}

export function formatTimestamp(timestamp: number): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(timestamp));
}

export function isImageFile(file: File): boolean {
  return file.type.startsWith('image/');
}

export function isTextFile(file: File): boolean {
  const textTypes = [
    'text/',
    'application/json',
    'application/xml',
    'application/javascript',
    'application/typescript',
    'application/x-yaml',
  ];
  return textTypes.some((t) => file.type.startsWith(t)) || !file.type;
}

export function downloadAsFile(content: string, filename: string, mimeType = 'text/plain') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
