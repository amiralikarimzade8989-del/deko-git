import { useEffect, useRef } from 'react';
import { editor } from 'monaco-editor/editor/editor.api.js';
import 'monaco-editor/basic-languages/monaco.contribution.js';
import EditorWorker from 'monaco-editor/editor/editor.worker.js?worker';

globalThis.MonacoEnvironment = { getWorker: () => new EditorWorker() };

export default function DiffEditor({ path, original, changed, unified, dark }: { path: string; original: string; changed: string; unified: boolean; dark: boolean }) {
  const container = useRef<HTMLDivElement>(null);
  const instance = useRef<editor.IStandaloneDiffEditor>(null);
  const model = useRef<{ original: editor.ITextModel; modified: editor.ITextModel }>(null);
  useEffect(() => {
    if (!container.current) return;
    const diff = editor.createDiffEditor(container.current, {
      readOnly: true, originalEditable: false, automaticLayout: true, minimap: { enabled: false },
      scrollBeyondLastLine: false, padding: { top: 12, bottom: 10 }, renderOverviewRuler: false, fontSize: 13,
      renderSideBySideInlineBreakpoint: 420, diffWordWrap: 'on', renderMarginRevertIcon: false,
    });
    instance.current = diff;
    return () => { diff.dispose(); instance.current = null; };
  }, []);
  useEffect(() => {
    const languages: Record<string, string> = { ts: 'typescript', tsx: 'typescript', js: 'javascript', jsx: 'javascript', rs: 'rust', py: 'python',
      md: 'markdown', json: 'json', css: 'css', html: 'html', yaml: 'yaml', yml: 'yaml', sh: 'shell' };
    const language = languages[path.split('.').at(-1) ?? ''] ?? 'plaintext';
    const originalModel = editor.createModel(original, language);
    const changedModel = editor.createModel(changed, language);
    const current = { original: originalModel, modified: changedModel };
    model.current = current;
    instance.current?.setModel(current);
    return () => { instance.current?.setModel(null); originalModel.dispose(); changedModel.dispose(); };
  }, [path, original, changed]);
  useEffect(() => { instance.current?.updateOptions({ renderSideBySide: !unified }); editor.setTheme(dark ? 'vs-dark' : 'vs'); }, [unified, dark]);
  return <div className="monaco-diff" ref={container} dir="ltr"/>;
}
