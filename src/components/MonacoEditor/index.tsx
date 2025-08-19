import React, { useState, useRef, useEffect } from 'react';
import { useMonaco } from '@monaco-editor/react';
import type { editor, IDisposable, languages } from 'monaco-editor';
import { defaultMonacoSuggestions, CustomCompletionItem } from './utils/monacoSuggestions';

interface CodeEditorProps {
  initialCode?: string; // O valor inicial, pode ser alterado pelo pai
  theme?: 'vs-dark' | 'vs' | 'light';
  options?: editor.IEditorOptions;
  onCodeChange?: (code: string) => void; // Callback para notificar o pai das mudanças
  customSuggestions?: CustomCompletionItem[];
}

const CodeEditor: React.FC<CodeEditorProps> = ({
  initialCode = '',
  theme = 'vs-dark',
  options = {},
  onCodeChange,
  customSuggestions = [],
}) => {
  const monaco = useMonaco();
  const editorContainerRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);

  // Dispensables para limpeza de listeners/provedores
  const completionProviderDisposable = useRef<IDisposable | null>(null);
  const changeListenerDisposable = useRef<IDisposable | null>(null);

  // Opções padrão para o editor
  const defaultEditorOptions: editor.IEditorOptions = {
    minimap: { enabled: true },
    fontSize: 16,
    automaticLayout: true,
    scrollBeyondLastLine: false,
    readOnly: false,
    lineNumbers: 'on',
    ...options,
  };

  // --- useEffect 1: Criação e Descarte do Editor e Listener de Mudança ---
  useEffect(() => {
    if (!monaco || !editorContainerRef.current) {
      return;
    }

    // Cria o editor apenas uma vez na montagem do componente
    if (!editorRef.current) {
      editorRef.current = monaco.editor.create(editorContainerRef.current, {
        value: initialCode, // Valor inicial na criação
        language: 'javascript',
        theme: theme,
        ...defaultEditorOptions,
      });

      // REGISTRA O LISTENER DE MUDANÇA DE CONTEÚDO
      changeListenerDisposable.current = editorRef.current.onDidChangeModelContent(() => {
        const newValue = editorRef.current?.getValue() || '';
        // Chama o callback onCodeChange APENAS se o valor realmente mudou
        if (onCodeChange) {
          onCodeChange(newValue);
        }
      });
    }

    // Função de limpeza para descartar o editor e o listener
    return () => {
      if (changeListenerDisposable.current) {
        changeListenerDisposable.current.dispose();
        changeListenerDisposable.current = null;
      }
      if (editorRef.current) {
        editorRef.current.dispose();
        editorRef.current = null;
      }
    };
  }, [monaco, theme, onCodeChange]); 

  // --- useEffect 2: Atualizar o valor do editor quando a prop `initialCode` muda ---
  useEffect(() => {
    // Apenas atualiza o valor do editor se a instância existe E o valor da prop mudou
    // (e se o valor interno do editor não é o mesmo que a prop para evitar feedback loop)
    if (editorRef.current && editorRef.current.getValue() !== initialCode) {
      editorRef.current.setValue(initialCode);
    }
  }, [initialCode]); // DEPENDÊNCIA: initialCode. Isso aciona setValue APENAS quando o pai passa um novo valor.

  // --- useEffect 3: Registrar e Descartar o Provedor de Sugestões ---
  // Este useEffect é separado porque a lógica do provedor pode depender de customSuggestions
  useEffect(() => {
    if (!monaco || !editorRef.current) {
      return;
    }

    // Remove provedor anterior se existir
    if (completionProviderDisposable.current) {
      completionProviderDisposable.current.dispose();
      completionProviderDisposable.current = null;
    }

    // Registra o novo provedor
    completionProviderDisposable.current = monaco.languages.registerCompletionItemProvider('javascript', {
      provideCompletionItems: (model, position) => {
        const word = model.getWordUntilPosition(position);
        const range = {
          startLineNumber: position.lineNumber,
          endLineNumber: position.lineNumber,
          startColumn: word.startColumn,
          endColumn: word.endColumn,
        };

        let suggestions: languages.CompletionItem[] = [];

        suggestions = customSuggestions.map(item => ({
            label: item.label,
            kind: monaco.languages.CompletionItemKind[item.kind.charAt(0).toUpperCase() + item.kind.slice(1) as keyof typeof monaco.languages.CompletionItemKind],
            insertText: item.insertText,
            documentation: item.documentation,
            range: range,
        }));

        if (customSuggestions.length === 0) {
            suggestions = defaultMonacoSuggestions.map(item => ({
                label: item.label,
                kind: monaco.languages.CompletionItemKind[item.kind.charAt(0).toUpperCase() + item.kind.slice(1) as keyof typeof monaco.languages.CompletionItemKind],
                insertText: item.insertText,
                documentation: item.documentation,
                range: range,
            }));
        }

        return { suggestions: suggestions };
      },
    });

    // Função de limpeza para descartar o provedor
    return () => {
      if (completionProviderDisposable.current) {
        completionProviderDisposable.current.dispose();
        completionProviderDisposable.current = null;
      }
    };
  }, [monaco, customSuggestions]); // DEPENDÊNCIAS: monaco, customSuggestions.

  // --- useEffect 4: Atualizar opções do editor (se necessário) ---
  useEffect(() => {
    if (editorRef.current) {
        // monaco.languages.CompletionItemKind etc. são acessados dentro do provedor
        // A instância do editor é que tem o updateOptions
        editorRef.current.updateOptions({ theme: theme, ...options });
    }
  }, [options, theme]); // Depende de options e theme

  return (
    <div style={{ height: '100%', width: '100%', border: '1px solid #ddd', overflow: 'hidden' }}>
      <div ref={editorContainerRef} style={{ height: '100%', width: '100%' }}>
        {/* Monaco Editor será renderizado aqui */}
      </div>
    </div>
  );
};

export default CodeEditor;