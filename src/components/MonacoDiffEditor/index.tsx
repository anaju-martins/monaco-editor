import React, { useRef, useEffect } from 'react';
import Editor, { useMonaco, Monaco } from '@monaco-editor/react'; // Importe useMonaco e Monaco
import type { editor, IDisposable } from 'monaco-editor';

interface CodeDiffViewerProps {
  originalCode: string;
  modifiedCode: string;
  language: string; // A linguagem de ambos os editores
  theme?: 'vs-dark' | 'vs' | 'light';
  options?: editor.IDiffEditorOptions; // Opções específicas para o Diff Editor
}

const CodeDiffViewer: React.FC<CodeDiffViewerProps> = ({
  originalCode,
  modifiedCode,
  language,
  theme = 'vs-dark',
  options = {},
}) => {
  const monaco = useMonaco(); // Hook para acessar a instância monaco
  const diffEditorRef = useRef<editor.IStandaloneDiffEditor | null>(null);
  const originalModelRef = useRef<editor.ITextModel | null>(null);
  const modifiedModelRef = useRef<editor.ITextModel | null>(null);

  // Opções padrão para o Diff Editor
  const defaultDiffOptions: editor.IDiffEditorOptions = {
    enableSplitViewResizing: true, // Permite redimensionar a divisão entre os editores
    renderSideBySide: true,        // Exibe os editores lado a lado (true) ou um acima do outro (false)
    readOnly: true,                // Por padrão, o diff editor é apenas para visualização
    automaticLayout: true,         // Ajusta o layout automaticamente
    renderOverviewRuler: true,     // Mostra o minimap com as diferenças
    diffCodeLens: true,            // Mostra os CodeLens para navegação nas diferenças
    scrollBeyondLastLine: false,
    fontSize: 14,
    minimap: { enabled: false }, // Minimap geralmente é desabilitado no diff editor por causa da régua de diferenças
    // ... outras opções
    ...options, // Sobrescreve com as opções passadas via props
  };

  useEffect(() => {
    if (!monaco) {
      console.log('Monaco instance not available yet for Diff Editor.');
      return;
    }

    // Cria os modelos de texto para o editor original e modificado
    // Se os modelos já existem e a linguagem é a mesma, podemos apenas atualizar o valor
    if (originalModelRef.current && originalModelRef.current.getLanguageId() === language) {
      originalModelRef.current.setValue(originalCode);
    } else {
      // Se a linguagem mudou ou o modelo não existe, cria um novo
      originalModelRef.current?.dispose(); // Descarta o modelo antigo se existir
      originalModelRef.current = monaco.editor.createModel(originalCode, language);
    }

    if (modifiedModelRef.current && modifiedModelRef.current.getLanguageId() === language) {
      modifiedModelRef.current.setValue(modifiedCode);
    } else {
      // Se a linguagem mudou ou o modelo não existe, cria um novo
      modifiedModelRef.current?.dispose(); // Descarta o modelo antigo se existir
      modifiedModelRef.current = monaco.editor.createModel(modifiedCode, language);
    }

    // Cria ou atualiza o Diff Editor
    if (!diffEditorRef.current) {
      const container = document.getElementById('diff-editor-container'); // Precisa de um ID no DOM
      if (container) {
        diffEditorRef.current = monaco.editor.createDiffEditor(container, {
          theme: theme,
          ...defaultDiffOptions,
        });
        diffEditorRef.current.setModel({
          original: originalModelRef.current,
          modified: modifiedModelRef.current,
        });
      }
    } else {
      // Atualiza os modelos se o editor já existe
      diffEditorRef.current.setModel({
        original: originalModelRef.current,
        modified: modifiedModelRef.current,
      });
    }

    // Cleanup: Descartar o editor e os modelos quando o componente for desmontado
    return () => {
      if (diffEditorRef.current) {
        diffEditorRef.current.dispose();
        diffEditorRef.current = null;
      }
      if (originalModelRef.current) {
        originalModelRef.current.dispose();
        originalModelRef.current = null;
      }
      if (modifiedModelRef.current) {
        modifiedModelRef.current.dispose();
        modifiedModelRef.current = null;
      }
    };
  }, [monaco, originalCode, modifiedCode, language, theme, options]); // Dependências

  return (
    <div style={{ height: '100%', width: '100%' }}>
      <div id="diff-editor-container" style={{ height: '100%', width: '100%' }}>
        {/* Monaco Editor será renderizado aqui */}
      </div>
    </div>
  );
};

export default CodeDiffViewer;