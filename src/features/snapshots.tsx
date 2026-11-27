import { useEffect, useState } from 'react';
import { call, failure } from '../api';
import { Field, Message, Modal } from '../components/ui';
import { useLanguage } from '../i18n';

type Schedule = { minutes: number; paths: string[] };
export function Snapshots({ path, close }: { path: string; close: () => void }) {
  const { l, t } = useLanguage();
  const [minutes, setMinutes] = useState(30);
  const [paths, setPaths] = useState('');
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    call<Schedule | null>('get_schedule', { path }).then(schedule => {
      if (active && schedule) { setEnabled(true); setMinutes(schedule.minutes); setPaths(schedule.paths.join('\n')); }
    }).catch(e => { if (active) setError(failure(e).message); }).finally(() => { if (active) setBusy(false); });
    return () => { active = false; };
  }, [path]);
  async function save() {
    setBusy(true); setError('');
    const selected = paths.split(/\r?\n/).filter(Boolean);
    try {
      await call('set_schedule', { path, schedule: enabled ? { minutes, paths: selected } : null, confirmed: true });
      close();
    } catch (e) { setError(failure(e).message); setBusy(false); }
  }
  return <Modal title={l('Automatic local snapshots', 'نسخه‌های محلی خودکار')} close={() => { if (!busy) close(); }}>
    <form className="dialog-body stack" onSubmit={e => { e.preventDefault(); void save(); }}>
      <p>{l('Create local versions of named tracked files while DeKo Git is open and the project is trusted. Snapshots pause when changes are chosen or a Git operation is in progress. Files stay on this computer.', 'در زمان باز بودن دکو گیت و اعتماد به مخزن، از فایل‌های ردیابی‌شدهٔ مشخص نسخهٔ محلی بگیرید. هنگام انتخاب تغییرات یا اجرای عملیات گیت، ثبت خودکار متوقف می‌شود. فایل‌ها روی همین رایانه می‌مانند.')}</p>
      {error && <Message error>{error}</Message>}
      <label className="check"><input type="checkbox" disabled={busy} checked={enabled} onChange={e => setEnabled(e.target.checked)}/>{l('Enable snapshots for this project', 'فعال‌سازی نسخه‌های خودکار برای این پروژه')}</label>
      {enabled && <>
        <Field label={l('Minutes between checks', 'فاصلهٔ بررسی به دقیقه')}><input type="number" min="5" max="1440" value={minutes} onChange={e => setMinutes(Number(e.target.value))} required/></Field>
        <Field label={l('Tracked relative paths, one per line', 'مسیر نسبی فایل‌های ردیابی‌شده، یکی در هر خط')}><textarea dir="ltr" rows={6} value={paths} onChange={e => setPaths(e.target.value)} required/></Field>
      </>}
      <div className="dialog-actions"><button type="button" disabled={busy} onClick={close}>{t('cancel')}</button><button className="primary" disabled={busy}>{l('Confirm schedule', 'تأیید برنامه')}</button></div>
    </form>
  </Modal>;
}
