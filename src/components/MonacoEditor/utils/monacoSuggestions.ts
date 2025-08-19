export interface CustomCompletionItem {
  label: string;
  kind: 'function' | 'variable' | 'class' | 'keyword' | 'text' | 'method';
  insertText: string;
  documentation?: string;
}

// Lista de sugestões padrão
export const defaultMonacoSuggestions: CustomCompletionItem[] = [
  {
    label: 'DataFile',
    kind: 'function',
    documentation: 'Objeto de acesso as propridades do documento.',
    insertText: 'Datafile.',
  },
  {
    label: 'BALM',
    kind: 'class',
    documentation: 'Classe de acesso a recursos do BALM.',
    insertText: 'BALM',
  },
  {
    label: 'GetProperty',
    kind: 'function',
    documentation: ' Busca propriedade pelo nome.@param nome da propriedade.',
    insertText: 'GetProperty("NomeDaPropriedade")',
  },
  {
    label: 'metadata',
    kind: 'class',
    documentation: 'Objeto que representa as configurações do Tipo de Documento',
    insertText: 'metadata.NomeDoCampo',
  },
  

 
];
