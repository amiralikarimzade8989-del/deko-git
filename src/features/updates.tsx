import { useState } from 'react';
import { Download } from 'lucide-react';
import { call, failure } from '../api';
import { Message, Modal } from '../components/ui';
import { useLanguage } from '../i18n';

type Update = { version: string; notes?: string };
export function Updates() {
  const { l, t } = useLanguage();
  const [busy, setBusy] = useState(false);
  const [found, setFound] = useState<Update>();
  const [message, setMessage] = useState<{ text: string; error?: boolean }>();
  async function perform(action: () => Promise<void>) {
    setBusy(true); setMessage(undefined);
    try { await action(); }
    catch (error) { setMessage({ text: failure(error).message, error: true }); }
    finally { setBusy(false); }
  }
  return <section className="panel settings-section"><h2><Download size={20}/>{l('Updates', 'به‌روزرسانی‌ها')}</h2>
    <p>{l('Installed version: DeKo Git 0.1.0. Checks run when you request them.', 'نسخهٔ نصب‌شده: دکو گیت ۰.۱.۰. بررسی فقط به درخواست شما انجام می‌شود.')}</p>
    <div className="inline"><button disabled={busy} onClick={() => void perform(async () => {
      const update = await call<Update | null>('check_update');
      if (update) setFound(update);
      else setMessage({ text: l('You have the latest version.', 'جدیدترین نسخه را دارید.') });
    })}>{busy ? t('working') : l('Check for updates', 'بررسی به‌روزرسانی')}</button>
    <button disabled={busy} onClick={() => void perform(async () => { await call('open_releases'); })}>{l('Open release downloads', 'باز کردن دریافت نسخه‌ها')}</button></div>
    {message && <Message error={message.error}>{message.text}</Message>}
    {found && <Modal title={l(`Version ${found.version} is available`, `نسخهٔ ${found.version} در دسترس است`)} close={() => { if (!busy) setFound(undefined); }}>
      <div className="dialog-body stack"><p className="multiline">{found.notes || l('The update package is verified before installation.', 'بستهٔ به‌روزرسانی پیش از نصب بررسی می‌شود.')}</p>
        <div className="dialog-actions"><button disabled={busy} onClick={() => setFound(undefined)}>{t('cancel')}</button><button className="primary" disabled={busy} onClick={() => {
          const version = found.version; setFound(undefined);
          void perform(async () => {
            await call('install_update', { version, confirmed: true });
            setMessage({ text: l('Update installed. Restart DeKo Git if it stays open.', 'نسخهٔ جدید نصب شد. اگر برنامه باز ماند آن را دوباره اجرا کنید.') });
          });
        }}>{l('Download and install', 'دریافت و نصب')}</button></div>
      </div>
    </Modal>}
  </section>;
}
