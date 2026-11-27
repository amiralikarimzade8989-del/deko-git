import { useEffect, useState } from 'react';
import { ExternalLink, GitBranch, GitFork } from 'lucide-react';
import { call, failure, type Account } from '../api';
import { Field, Message, Modal } from '../components/ui';
import { useLanguage } from '../i18n';

export function Onboarding({ git, onClose, onDone }: { git: string; onClose: () => void; onDone: (account: Account) => Promise<void> }) {
  const { l, t } = useLanguage();
  const [client, setClient] = useState('');
  const [installerResult, setInstallerResult] = useState('');
  const [code, setCode] = useState<{ code: string; interval: number }>();
  const [account, setAccount] = useState<Account>();
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const tour = [
    [l('Open a project', 'یک پروژه باز کنید'), l('Choose a real Git folder or create a new one. Each project opens in its own tab.', 'یک پوشهٔ گیت انتخاب کنید یا پروژه‌ای بسازید. هر پروژه زبانهٔ خودش را دارد.')],
    [l('Save a version', 'یک نسخه ذخیره کنید'), l('Choose the changes to include and write a short summary. Your version is saved on this computer.', 'تغییرات را انتخاب کنید و توضیح کوتاهی بنویسید. نسخه روی همین رایانه ذخیره می‌شود.')],
    [l('Try a work path', 'یک مسیر کار بسازید'), l('A branch lets you work on a separate path and combine your work later.', 'شاخه مسیر جداگانه‌ای برای کار می‌سازد که بعداً می‌توانید با مسیر اصلی ترکیب کنید.')],
    [l('Share your work', 'کار خود را به اشتراک بگذارید'), l('An online copy is a separate repository. Check for updates before sending local versions.', 'نسخهٔ آنلاین یک مخزن جداست. پیش از ارسال نسخه‌های محلی، به‌روزرسانی‌ها را بررسی کنید.')],
    [l('Recover safely', 'تغییرات را بازیابی کنید'), l('Review effects before restoring a file or undoing a saved version.', 'پیش از بازیابی فایل یا برگرداندن یک نسخه، اثر آن را بررسی کنید.')],
  ];
  useEffect(() => {
    if (!code) return;
    let live = true;
    let timer: number;
    const poll = async () => {
      try {
        const value = await call<Account | null>('device_poll');
        if (!live) return;
        if (value) { setAccount(value); setCode(undefined); }
        else timer = window.setTimeout(poll, code.interval * 1000);
      } catch (error) {
        if (live) { setError(failure(error).message); setCode(undefined); }
      }
    };
    timer = window.setTimeout(poll, code.interval * 1000);
    return () => { live = false; window.clearTimeout(timer); };
  }, [code]);
  const close = () => { if (busy) return; void call('device_cancel').catch(() => {}); onClose(); };
  async function signIn() {
    setBusy(true); setError('');
    try { setCode(await call('device_start', { clientId: client })); }
    catch (error) { setError(failure(error).message); }
    finally { setBusy(false); }
  }
  async function finish() {
    if (!account) return;
    setBusy(true);
    try { await onDone(account); }
    catch (error) { setError(failure(error).message); }
    finally { setBusy(false); }
  }
  return <Modal title={l('Set up DeKo Git', 'راه‌اندازی دکو گیت')} close={close}>
    <div className="dialog-body stack">
      {error && <Message error>{error}</Message>}
      {installerResult && <Message>{installerResult}</Message>}
      {account ? <>
        <div className="tour"><img src="/mascot.webp" alt="" style={{ transform: `rotate(${(step - 2) * 5}deg)` }}/><div><small>{step + 1} / {tour.length}</small><h3>{tour[step][0]}</h3><p>{tour[step][1]}</p></div></div>
        <div className="dialog-actions"><button disabled={step === 0} onClick={() => setStep(step - 1)}>{l('Back', 'بازگشت')}</button>
          <button className="primary" disabled={busy} onClick={step + 1 === tour.length ? () => void finish() : () => setStep(step + 1)}>{step + 1 === tour.length ? l('Finish setup', 'پایان راه‌اندازی') : l('Next', 'بعدی')}</button></div>
      </> : !git ? <>
        <p>{l('Git must be installed before you can open or create projects.', 'پیش از ساخت یا باز کردن پروژه، گیت باید نصب باشد.')}</p>
        <button className="primary" disabled={busy} onClick={() => {
          if (!window.confirm(l('Install Git through your operating system’s package manager?', 'گیت با مدیر بستهٔ سیستم‌عامل نصب شود؟'))) return;
          setBusy(true); setError(''); setInstallerResult('');
          void call<string>('install_git', { confirmed: true }).then(setInstallerResult).catch(e => setError(failure(e).message)).finally(() => setBusy(false));
        }}>{busy ? t('working') : l('Install Git', 'نصب گیت')}</button>
        <button onClick={() => void call('open_help', { page: 'git' }).catch(e => setError(failure(e).message))}><ExternalLink size={16}/>{l('Open official Git downloads', 'باز کردن صفحهٔ رسمی دریافت گیت')}</button>
      </> : code ? <>
        <p>{l('Enter this code on GitHub, then return here. DeKo Git does not need your password.', 'کد را در گیت‌هاب وارد کنید و به این پنجره برگردید. دکو گیت به رمز عبور شما نیاز ندارد.')}</p>
        <output className="device-code" dir="ltr">{code.code}</output>
        <button className="primary" onClick={() => void call('device_browser').catch(e => setError(failure(e).message))}><ExternalLink size={16}/>{l('Open GitHub device page', 'باز کردن صفحهٔ تأیید دستگاه')}</button>
        <button onClick={() => { void call('device_cancel'); setCode(undefined); }}>{t('cancel')}</button>
      </> : <>
        <div className="pill"><GitBranch size={14}/><span dir="ltr">{git}</span></div>
        <p>{l('Sign in through GitHub. Repository access allows the selected account to list, create and manage repositories through GitHub. Local work is available offline after setup.', 'از طریق گیت‌هاب وارد شوید. دسترسی به مخزن‌ها برای نمایش، ساخت و مدیریت مخزن‌های حساب انتخاب‌شده استفاده می‌شود. پس از راه‌اندازی، کار محلی آفلاین در دسترس است.')}</p>
        <button className="primary" disabled={busy} onClick={() => void signIn()}><GitFork size={18}/>{l('Get GitHub sign-in code', 'دریافت کد ورود گیت‌هاب')}</button>
        <details open={error && !client ? true : undefined}><summary>{l('OAuth configuration', 'پیکربندی OAuth')}</summary>
          <Field label={l('OAuth Client ID (if required)', 'شناسهٔ برنامهٔ OAuth (در صورت نیاز)')}><input dir="ltr" value={client} onChange={e => setClient(e.target.value)} /></Field>
          <p className="muted">{l('Use an OAuth application with Device Flow enabled. A client secret is never required.', 'از برنامهٔ OAuth با جریان دستگاه فعال استفاده کنید. نیازی به کلید محرمانه نیست.')}</p>
          <button onClick={() => void call('open_help', { page: 'oauth' }).catch(e => setError(failure(e).message))}>{l('GitHub developer settings', 'تنظیمات توسعه‌دهندهٔ گیت‌هاب')}</button>
        </details>
      </>}
    </div>
  </Modal>;
}
