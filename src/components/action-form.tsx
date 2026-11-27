import { useState } from 'react';
import { file, folder, saveFile, failure, type Request } from '../api';
import { Field, Message, Modal } from './ui';
import { useLanguage } from '../i18n';
import type { Inspect, Perform } from '../features/changes';

type Key = 'a' | 'b' | 'text' | 'index' | 'checked';
export type Control = { key: Key; label: string; mode?: 'text' | 'area' | 'number' | 'check' | 'folder' | 'file' | 'save' | 'select';
  optional?: boolean; default?: string | number | boolean; options?: { value: string; name: string }[] };
export type Form = { kind: string; title: string; detail?: string; inputs?: Control[]; read?: boolean; values?: Partial<Request> };

export function ActionForm({ form, close, run, inspect }: { form: Form; close: () => void; run: Perform; inspect: Inspect }) {
  const { l, t } = useLanguage();
  const [values, setValues] = useState<Partial<Record<Key, string | number | boolean>>>(Object.fromEntries(
    (form.inputs ?? []).map(field => [field.key, field.default ?? (field.mode === 'check' ? false : field.mode === 'number' ? 0 : '')]),
  ));
  const [error, setError] = useState('');
  const set = (key: Key, value: string | number | boolean) => setValues(old => ({ ...old, [key]: value }));
  function submit() {
    const request = { kind: form.kind, ...form.values, ...values } as Request;
    for (const f of form.inputs ?? []) {
      if (!f.optional && f.mode !== 'check' && String(values[f.key] ?? '').trim() === '') {
        setError(l('Complete the required fields.', 'فیلدهای الزامی را پر کنید.')); return;
      }
    }
    close();
    if (form.read) { void inspect(request, form.title); return; }
    const summary = (form.inputs ?? []).filter(f => ['a', 'b', 'index'].includes(f.key) && values[f.key] !== '')
      .map(f => `${f.label}  ${values[f.key] ?? ''}`).join('\n');
    void run(request, form.title, [form.detail, summary].filter(Boolean).join('\n\n') || l('This updates the selected repository.', 'این عملیات مخزن انتخاب‌شده را به‌روزرسانی می‌کند.'));
  }
  return <Modal title={form.title} close={close}>
    <form className="dialog-body stack" onSubmit={e => { e.preventDefault(); submit(); }}>
      {error && <Message error>{error}</Message>}
      {form.detail && <p>{form.detail}</p>}
      {form.inputs?.map(f => {
        const value = values[f.key] ?? '';
        if (f.mode === 'check') return <label className="check" key={f.key}><input type="checkbox" checked={Boolean(value)} onChange={e => set(f.key, e.target.checked)}/>{f.label}</label>;
        return <Field key={f.key} label={f.label}>
          {f.mode === 'area' ? <textarea required={!f.optional} rows={6} value={String(value)} onChange={e => set(f.key, e.target.value)}/> :
            f.mode === 'number' ? <input required={!f.optional} min={0} type="number" value={Number(value)} onChange={e => set(f.key, Number(e.target.value))}/> :
              f.mode === 'select' ? <select required={!f.optional} value={String(value)} onChange={e => set(f.key, e.target.value)}>
                <option value="">{l('Choose an option', 'انتخاب گزینه')}</option>{f.options?.map(o => <option key={o.value} value={o.value}>{o.name}</option>)}</select> :
                f.mode === 'file' || f.mode === 'folder' || f.mode === 'save' ? <span className="input-group">
                  <input value={String(value)} dir="ltr" onChange={e => set(f.key, e.target.value)}/>
                  <button type="button" onClick={() => {
                    const select = f.mode === 'file' ? file() : f.mode === 'folder' ? folder() : saveFile(String(value));
                    void select.then(path => { if (path) set(f.key, path); }).catch(e => setError(failure(e).message));
                  }}>{l('Browse', 'مرور')}</button></span> : <input dir="auto" required={!f.optional} value={String(value)} onChange={e => set(f.key, e.target.value)}/>
          }
        </Field>;
      })}
      <div className="dialog-actions"><button type="button" onClick={close}>{t('cancel')}</button><button className="primary">{form.read ? l('Show result', 'نمایش نتیجه') : l('Review', 'بازبینی')}</button></div>
    </form>
  </Modal>;
}
