'use client';

import CodeEditor from '@/components/MonacoEditor';
import CodeDiffViewer from '@/components/MonacoDiffEditor';
import { defaultMonacoSuggestions } from '@/components/MonacoEditor/utils/monacoSuggestions';
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Paper,
} from '@mui/material';
import React, { useState, useCallback } from 'react';
import styles from './page.module.css';

const BASIC_RULE_CODE = `// Comece a escrever sua regra aqui!
// Exemplo:
function calculateDiscount(price, quantity) {
  if (price * quantity > 100) {
    return price * quantity * 0.10; // 10% de desconto
  }
  return 0;
}
`;

export default function EditorPage() {
  const [originalRuleCode, setOriginalRuleCode] = useState<string>(BASIC_RULE_CODE);
  const [currentEditedCode, setCurrentEditedCode] = useState<string>(BASIC_RULE_CODE);
  const [showDiffModal, setShowDiffModal] = useState(false);

  const handleEditorCodeChange = useCallback((newCode: string) => {
    setCurrentEditedCode(newCode);
  }, []);

  const handleSaveRule = useCallback(() => {
    alert('Regra salva localmente!');
    setOriginalRuleCode(currentEditedCode);
  }, [currentEditedCode]);

  const handleReviewChanges = useCallback(() => {
    setShowDiffModal(true);
  }, []);

  const handleCloseDiffModal = useCallback(() => {
    setShowDiffModal(false);
  }, []);

  return (
    <>
      <Box className={styles.container}>
        <Paper elevation={3} className={styles.paper}>
          <h2 className={styles.heading}>Editor de Código</h2>

          {/* --- Editor de Código Principal --- */}
          <Box className={styles.editorContainer}>
            <CodeEditor
              initialCode={currentEditedCode}
              onCodeChange={handleEditorCodeChange}
              customSuggestions={defaultMonacoSuggestions}
              theme="vs-dark"
              options={{
                fontSize: 14,
                minimap: { enabled: true },
                lineNumbers: 'on',
                wordWrap: 'on',
              }}
            />
          </Box>

          {/* --- Botões de Ação --- */}
          <Box className={styles.actions}>
            <Button
              variant="outlined"
              onClick={handleReviewChanges}
              disabled={originalRuleCode === currentEditedCode}
              className={styles.reviewButton}
            >
              Revisar Mudanças
            </Button>
            <Button
              variant="contained"
              onClick={handleSaveRule}
              disabled={originalRuleCode === currentEditedCode}
              className={styles.saveButton}
            >
              Salvar Regra
            </Button>
          </Box>
        </Paper>
      </Box>

      {/* --- Modal para o Diff Editor (revisão) --- */}
      <Dialog open={showDiffModal} onClose={handleCloseDiffModal} maxWidth="xl" fullWidth>
        <DialogTitle className={styles.dialogTitle}>
          Revisar Mudanças na Regra
        </DialogTitle>
        <DialogContent dividers className={styles.dialogContent}>
          <CodeDiffViewer
            originalCode={originalRuleCode}
            modifiedCode={currentEditedCode}
            language="javascript"
            theme="vs-dark"
          />
        </DialogContent>
        <DialogActions className={styles.dialogActions}>
          <Button onClick={handleCloseDiffModal} color="primary" variant="outlined">
            Fechar
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
