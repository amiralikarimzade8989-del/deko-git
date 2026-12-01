import { useEffect, useState } from 'react';
import { ExternalLink, GitFork } from 'lucide-react';
import { call, failure, type Account } from '../api';
import { Message, Modal } from '../components/ui';
import { DekuImage } from '../components/deku';
import { useLanguage } from '../i18n';
import { TourFormTip } from './live-tour';

type SignIn = { state: 'starting' } | { state: 'code'; code: string } | { state: 'connected'; account: Account };

export function Onboarding({ guided, git, onClose, onDone }: { guided?: boolean; git: string; onClose: () => void; onDone: (account: Account) => Promise<void> }) {
  const { l, t } = useLanguage();
  const [message, setMessage] = useState('');
  const [issue, setIssue] = useState<{ code: string; message: string }>();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const error = (value: unknown) => setIssue(failure(value));
  const close = () => {
    if (busy) return;
    if (waiting) void call('github_cancel').catch(() => {});
    onClose();
  };
  useEffect(() => {
    if (!waiting) return;
    let live = true;
    let timer: number;
    const poll = async () => {
      try {
        const result = await call<SignIn>('github_poll');
        if (!live) return;
        if (result.state === 'connected') { await onDone(result.account); return; }
        if (result.state === 'code') setCode(result.code);
        timer = window.setTimeout(poll, 650);
      } catch (value) {
        if (live) { setWaiting(false); setCode(''); setIssue(failure(value)); }
      }
    };
    timer = window.setTimeout(poll, 350);
    return () => { live = false; window.clearTimeout(timer); };
  }, [waiting, onDone]);
  async function connect() {
    setBusy(true); setIssue(undefined); setMessage(''); setCode('');
    try { await call('github_start'); setWaiting(true); }
    catch (value) { error(value); }
    finally { setBusy(false); }
  }
  async function openGitHub() {
    try {
      if (navigator.clipboard) await navigator.clipboard.writeText(code).catch(() => {});
      await call('device_browser');
    } catch (value) { error(value); }
  }
  const errorText = issue && (issue.code === 'network' ?
    l('Could not reach GitHub. Check your internet connection and try again.', 'ارتباط با گیت‌هاب برقرار نشد. اینترنت را بررسی کنید و دوباره تلاش کنید.') :
    issue.code === 'github_cli_missing' ?
      l('Install GitHub CLI to enable sign-in on this computer.', 'برای فعال شدن ورود در این دستگاه، ابزار رسمی GitHub CLI را نصب کنید.') :
      issue.code === 'expired' ?
        l('This code expired. Sign in again for a new code.', 'مهلت این کد تمام شد. برای دریافت کد جدید دوباره وارد شوید.') :
        l(issue.message, 'این مرحله کامل نشد. دوباره تلاش کنید یا فعلاً پنجره را ببندید.'));
  return <Modal title={git ? l('Sign in to GitHub', 'ورود به گیت‌هاب') : l('Set up Git', 'نصب گیت')} close={close}>
    <div className="dialog-body stack">
      <div className="deku-sign-in"><DekuImage scene="online" width={94} height={78}/>
        <p>{git ? l('Want an online copy? Connect your account in the browser first.', 'نسخهٔ آنلاین می‌خواهی؟ اول حسابت را در مرورگر وصل کن.') :
          l('We only need to set up Git once on this computer.', 'گیت را فقط یک بار روی این رایانه نصب می‌کنیم.')}</p></div>
      {errorText && <Message error>{errorText}</Message>}
      {message && <Message>{message}</Message>}
      {!git ? <>
        <p>{l('Install Git once to open and save projects on this computer.', 'برای باز کردن و ذخیرهٔ پروژه‌ها روی این رایانه، یک‌بار گیت را نصب کنید.')}</p>
        <button className="primary" disabled={busy} onClick={() => {
          if (!window.confirm(l('Install Git now?', 'گیت نصب شود؟'))) return;
          setBusy(true); setIssue(undefined);
          void call('install_git', { confirmed: true }).then(() => setMessage(l('Git is ready. Close and reopen DeKo Git.', 'گیت آماده است. دکو گیت را ببندید و دوباره باز کنید.'))).catch(error).finally(() => setBusy(false));
        }}>{busy ? t('working') : l('Install Git', 'نصب گیت')}</button>
        <button onClick={() => void call('open_help', { page: 'git' }).catch(error)}>{l('Open official Git downloads', 'دانلود گیت از سایت رسمی')}</button>
      </> : code ? <>
        <p>{l('Open GitHub, paste this one-time code, then confirm access. This window will update automatically.', 'گیت‌هاب را باز کنید، این کد یک‌بارمصرف را وارد کنید و دسترسی را تأیید کنید. این پنجره خودکار به‌روز می‌شود.')}</p>
        <output className="device-code" aria-label={l('One-time code', 'کد یک‌بارمصرف')} dir="ltr">{code}</output>
        <button className={guided ? 'primary tour-form-target' : 'primary'} onClick={() => void openGitHub()}><ExternalLink size={16}/>{l('Copy code and open GitHub', 'کپی کد و باز کردن گیت‌هاب')}</button>
        {guided && <TourFormTip scene="online">{l('Use the green-outlined button directly above this tip to copy the code and open your browser.', 'دکمهٔ کادردار درست بالای این نکته را بزن تا کد کپی شود و مرورگر باز شود.')}</TourFormTip>}
        <p className="muted" role="status">{l('Waiting for your confirmation on GitHub…', 'در انتظار تأیید شما در گیت‌هاب…')}</p>
      </> : <>
        <p>{l('Connect your account to open and upload projects on GitHub. The official GitHub CLI connects your account. Enter your password on GitHub in your browser.', 'حساب خود را وصل کنید تا بتوانید پروژه‌ها را از گیت‌هاب باز کنید یا به آن بفرستید. اتصال از طریق ابزار رسمی گیت‌هاب انجام می‌شود و رمز عبور را فقط در سایت گیت‌هاب وارد می‌کنید.')}</p>
        {guided && <TourFormTip scene="online">{l('Click the outlined button below to request your one-time code.', 'برای گرفتن کد یک‌بارمصرف، دکمهٔ کادردار پایین همین توضیح را بزن.')}</TourFormTip>}
        <button className={guided ? 'primary tour-form-target' : 'primary'} disabled={busy || waiting} onClick={() => void connect()}><GitFork size={18}/>{waiting ? l('Requesting a code…', 'در حال دریافت کد…') : l('Continue with GitHub', 'ادامه با گیت‌هاب')}</button>
        {issue?.code === 'github_cli_missing' && <button onClick={() => void call('open_help', { page: 'github-cli' }).catch(error)}>{l('Open official GitHub CLI downloads', 'دانلود ابزار رسمی GitHub CLI')}</button>}
      </>}
      <div className="dialog-actions"><button disabled={busy} onClick={close}>{git ? l('Work locally for now', 'فعلاً روی همین رایانه کار می‌کنم') : t('close')}</button></div>
    </div>
  </Modal>;
}
