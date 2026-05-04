import { useMemo } from 'react';
import { DiffEditor } from '@monaco-editor/react';
import type { DiffResult } from '../../types';
import { detectLanguage } from '../../utils/fileHelpers';

interface MonacoDiffViewProps {
  result: DiffResult;
  lineWrap: boolean;
}

/** Map our language IDs to Monaco language identifiers */
function toMonacoLanguage(lang?: string): string {
  const map: Record<string, string> = {
    javascript: 'javascript',
    typescript: 'typescript',
    python: 'python',
    java: 'java',
    css: 'css',
    html: 'html',
    json: 'json',
    xml: 'xml',
    markdown: 'markdown',
    yaml: 'yaml',
    sql: 'sql',
    plaintext: 'plaintext',
  };
  return map[lang || 'plaintext'] || 'plaintext';
}

export default function MonacoDiffView({ result, lineWrap }: MonacoDiffViewProps) {
  const language = useMemo(() => {
    const detected = result.original.language || detectLanguage(result.original.name);
    return toMonacoLanguage(detected);
  }, [result]);

  const editorHeight = useMemo(() => {
    const lineCount = Math.max(
      result.original.content.split('\n').length,
      result.modified.content.split('\n').length
    );
    // Clamp between 400px and 80vh (~900px)
    return Math.max(400, Math.min(lineCount * 20, 900));
  }, [result]);

  return (
    <div className="card overflow-hidden animate-fade-in">
      {/* Header */}
      <div className="grid grid-cols-2 divide-x divide-gray-800">
        <div className="px-4 py-2 bg-gray-900/80 border-b border-gray-800">
          <span className="text-xs font-semibold text-blue-400 uppercase tracking-wider">
            Original — {result.original.name}
          </span>
        </div>
        <div className="px-4 py-2 bg-gray-900/80 border-b border-gray-800">
          <span className="text-xs font-semibold text-purple-400 uppercase tracking-wider">
            Modified — {result.modified.name}
          </span>
        </div>
      </div>

      <DiffEditor
        height={editorHeight}
        language={language}
        original={result.original.content}
        modified={result.modified.content}
        theme="vs-dark"
        options={{
          readOnly: true,
          renderSideBySide: true,
          minimap: { enabled: true },
          scrollBeyondLastLine: false,
          fontSize: 13,
          fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
          lineNumbers: 'on',
          wordWrap: lineWrap ? 'on' : 'off',
          diffWordWrap: lineWrap ? 'on' : 'off',
          renderWhitespace: 'selection',
          automaticLayout: true,
          glyphMargin: true,
          folding: true,
          lineDecorationsWidth: 10,
          ignoreTrimWhitespace: false,
          renderIndicators: true,
          originalEditable: false,
        }}
      />
    </div>
  );
}
