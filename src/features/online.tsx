import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Cloud, Plus } from 'lucide-react';
import { call, failure, readGit, type Status } from '../api';
import { Field, Message, Modal } from '../components/ui';
import type { Form } from '../components/action-form';
import { useLanguage } from '../i18n';
import type { Inspect, Perform } from './changes';

type HostedItem = { title?: string; full_name?: string; name?: string; body?: string; html_url?: string; clone_url?: string; state?: string };
type HostedMode = 'create' | 'pulls' | 'createPull' | 'releases' | 'list';

export function Online({ path, status, marker, advanced, busy, ask, run, inspect, connected, signIn }: {
  connected: boolean; signIn: () => void; path: string; status: Status; marker: number; advanced: boolean; busy: boolean; ask: (form: Form) => void; run: Perform; inspect: Inspect;
}) {
  const { l, t } = useLanguage();
  const [rows, setRows] = useState<{ name: string; fetch?: string; push?: string }[]>([]);
  const [error, setError] = useState('');
  const [hosted, setHosted] = useState<HostedMode>();
  useEffect(() => {
    const controller = new AbortController();
    readGit(path, { kind: 'remotes' }, controller.signal).then(({ text }) => {
      const map = new Map<string, { name: string; fetch?: string; push?: string }>();
      for (const row of text.split('\n')) {
        const fields = row.match(/^([^\t]+)\t(.*) \((fetch|push)\)$/);
        if (!fields) continue;
        const [ , name, url, role] = fields;
        const result = map.get(name) ?? { name };
        if (role === 'fetch') result.fetch = url; else result.push = url;
        map.set(name, result);
      }
      if (!controller.signal.aborted) { setRows([...map.values()]); setError(''); }
    }).catch(e => { if (!controller.signal.aborted) setError(failure(e).message); });
    return () => { controller.abort(); };
  }, [path, marker]);
  return <div className="page stack">
    <div className="page-intro heading-action"><div><h1>{t('online')}</h1><p>{l('Connect another repository to exchange saved versions.', 'برای تبادل نسخه‌های ذخیره‌شده، مخزن دیگری متصل کنید.')}</p></div>
      <button data-tour="add-remote" className="primary" disabled={busy} onClick={() => ask({ kind: 'addRemote', title: l('Add an online copy', 'افزودن نسخهٔ آنلاین'),
        detail: l('Save this address for future transfers.', 'این نشانی برای انتقال‌های آینده ذخیره می‌شود.'),
        inputs: [{ key: 'a', label: l('Connection name', 'نام اتصال'), default: 'origin' }, { key: 'b', label: l('HTTPS or SSH address', 'نشانی HTTPS یا SSH') }]
      })}><Plus size={17}/>{l('Add online copy', 'افزودن نسخهٔ آنلاین')}</button>
    </div>
    <div className="status-strip panel">
      <div><ArrowUp size={20}/><strong>{status.ahead}</strong><span>{l('ahead', 'جلوتر')}</span></div>
      <div><ArrowDown size={20}/><strong>{status.behind}</strong><span>{l('behind', 'عقب‌تر')}</span></div>
      <div><Cloud size={20}/><span>{status.upstream ?? l('No upstream set', 'بالادست تنظیم نشده')}</span></div>
    </div>
    {status.lastFetch && <p className="muted">{l('Last fetch in this repository', 'آخرین دریافت در این مخزن')} {new Date(status.lastFetch * 1000).toLocaleString(l('en', 'fa'))}</p>}
    <p className="muted">{l('Counts use the last downloaded status. Check for online updates to refresh it.', 'شمارش بر اساس آخرین وضعیت دریافت‌شده است. برای تازه‌سازی، به‌روزرسانی آنلاین را بررسی کنید.')}</p>
    {error && <Message error>{error}</Message>}
    {rows.map(remote => <section className="panel remote-card stack" key={remote.name}>
      <div><h2>{remote.name}</h2><small dir="ltr">{remote.fetch}</small>{remote.push !== remote.fetch && <small dir="ltr">{remote.push}</small>}</div>
      <div className="inline">
        <button data-tour="fetch-remote" disabled={busy} onClick={() => void run({ kind: 'fetch', a: remote.name }, l('Check for online updates', 'بررسی به‌روزرسانی آنلاین'), l('Download online references and versions. Your working files stay as they are.', 'مرجع‌ها و نسخه‌های آنلاین دریافت می‌شوند. فایل‌های کاری دست‌نخورده می‌مانند.'))}>{l('Check for updates', 'بررسی به‌روزرسانی')}</button>
        <button data-tour="pull-remote" disabled={busy || !status.branch} onClick={() => ask({ kind: 'pull', title: l('Bring in online changes', 'دریافت تغییرات آنلاین'), values: { a: remote.name },
          detail: l('Download and integrate only if the current branch can move forward directly.', 'تغییرات فقط اگر شاخهٔ فعلی بتواند مستقیماً جلو برود دریافت و اعمال می‌شوند.'),
          inputs: [{ key: 'b', label: l('Online work path', 'مسیر کار آنلاین'), default: status.upstream?.startsWith(remote.name + '/') ? status.upstream.slice(remote.name.length + 1) : status.branch ?? '' }]
        })}>{l('Bring in changes', 'دریافت تغییرات')}</button>
        <button data-tour="preview-outgoing" disabled={busy || !status.branch || !status.oid} onClick={() => void inspect({ kind: 'outgoing', a: remote.name }, l('Versions to send', 'نسخه‌های آمادهٔ ارسال'))}>{l('Preview outgoing', 'پیش‌نمایش ارسال')}</button>
        <button data-tour="push-remote" className="primary" disabled={busy || !status.branch || !status.oid} onClick={() => void run({ kind: 'push', a: remote.name, checked: !status.upstream },
          l('Send versions online', 'ارسال نسخه‌ها به آنلاین'), l(`Upload ${status.branch} to ${remote.name} (${remote.push ?? remote.fetch ?? ''}). Visibility follows your remote settings.`,
            `${status.branch} به ${remote.name} (${remote.push ?? remote.fetch ?? ''}) ارسال می‌شود. دسترسی طبق تنظیمات مقصد است.`))}>{l('Send online', 'ارسال آنلاین')}</button>
      </div>
      {status.upstream?.startsWith(remote.name + '/') && status.branch && <button disabled={busy || status.state !== 'idle'} onClick={() => void run({
        kind: 'sync', a: remote.name, b: status.upstream!.slice(remote.name.length + 1),
      }, l('Synchronize with upstream', 'همگام‌سازی با مسیر بالادست'), l('Download online updates, integrate only if the work path can move forward directly, then send local versions to the configured upstream. Diverged histories stop before upload.', 'به‌روزرسانی آنلاین دریافت می‌شود، در صورت امکان پیشروی مستقیم اعمال می‌شود و سپس نسخه‌های محلی برای بالادست ارسال می‌شوند. اگر تاریخچه‌ها جدا شده باشند، عملیات پیش از ارسال متوقف می‌شود.'))}>
        {l('Synchronize with upstream', 'همگام‌سازی با مسیر بالادست')}</button>}
      {advanced && <details><summary>{l('Connection options', 'گزینه‌های اتصال')}</summary>
        <div className="inline">
          <button disabled={busy} onClick={() => ask({ kind: 'editRemote', title: l('Edit the connection URL', 'ویرایش نشانی اتصال'), values: { a: remote.name }, inputs: [
            { key: 'b', label: l('New HTTPS or SSH URL', 'نشانی جدید HTTPS یا SSH') }, { key: 'checked', mode: 'check', label: l('Change push URL only', 'فقط تغییر نشانی ارسال') },
          ] })}>{l('Edit URL', 'ویرایش نشانی')}</button>
          <button disabled={busy} onClick={() => ask({ kind: 'renameRemote', title: l('Rename connection', 'تغییر نام اتصال'), values: { a: remote.name }, inputs: [{ key: 'b', label: l('New name', 'نام جدید') }] })}>{l('Rename', 'تغییر نام')}</button>
          <button disabled={busy} onClick={() => void run({ kind: 'removeRemote', a: remote.name }, l('Remove connection', 'حذف اتصال'), l('Remove the local connection and related tracking references.', 'اتصال محلی و مراجع ردیابی مربوط حذف می‌شوند.'))}>{l('Remove connection', 'حذف اتصال')}</button>
          <button disabled={busy} onClick={() => ask({ kind: 'deleteRemoteBranch', title: l('Delete online work path', 'حذف مسیر کار آنلاین'), detail: l('Deletes the named branch on the remote and can affect others.', 'شاخهٔ مقصد حذف می‌شود و ممکن است روی دیگران اثر بگذارد.'), values: { a: remote.name }, inputs: [{ key: 'b', label: l('Online branch name', 'نام شاخهٔ آنلاین') }] })}>{l('Delete online branch', 'حذف شاخهٔ آنلاین')}</button>
        </div>
      </details>}
    </section>)}
    <section className="panel remote-card stack"><h2>GitHub</h2>{!connected ? <>
      <p>{l('Connect your account to work with your GitHub projects here.', 'حسابتان را وصل کنید تا از همین‌جا با پروژه‌های گیت‌هاب کار کنید.')}</p>
      <div><button className="primary" onClick={signIn}>{l('Sign in to GitHub', 'ورود به گیت‌هاب')}</button></div>
    </> : <div className="inline">
      <button onClick={() => setHosted('list')}>{l('My repositories', 'مخزن‌های من')}</button>
      <button onClick={() => setHosted('create')}>{l('Create hosted repository', 'ساخت مخزن میزبانی‌شده')}</button>
      <button onClick={() => setHosted('pulls')}>{l('View pull requests', 'نمایش درخواست‌های ادغام')}</button>
      <button onClick={() => setHosted('createPull')}>{l('Open pull request', 'ساخت درخواست ادغام')}</button>
      <button onClick={() => setHosted('releases')}>{l('View releases', 'نمایش انتشارها')}</button>
    </div>}</section>
    {hosted && <Hosted mode={hosted} close={() => setHosted(undefined)}/>}
  </div>;
}

function Hosted({ mode, close }: { mode: HostedMode; close: () => void }) {
  const { l, t } = useLanguage();
  const [source, setSource] = useState('');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [head, setHead] = useState('');
  const [base, setBase] = useState('main');
  const [privateRepo, setPrivate] = useState(true);
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<HostedItem[]>();
  const writes = mode === 'create' || mode === 'createPull';
  async function submit() {
    const request = mode === 'create' ? { kind: mode, name: title, description: body, private: privateRepo, confirmed: confirm } :
      mode === 'createPull' ? { kind: mode, slug: source, title, head, base, body, confirmed: confirm } :
        mode === 'list' ? { kind: mode, page: 1 } : { kind: mode, slug: source };
    try {
      setBusy(true); setError('');
      const value = await call<HostedItem | HostedItem[]>('github_request', { request });
      setResult(Array.isArray(value) ? value : [value]);
    } catch (e) { setError(failure(e).message); }
    finally { setBusy(false); }
  }
  return <Modal title={l('GitHub repository tools', 'ابزارهای مخزن گیت‌هاب')} close={close}>
    <form className="dialog-body stack" onSubmit={e => { e.preventDefault(); void submit(); }}>
      {error && <Message error>{error}</Message>}
      {mode !== 'list' && mode !== 'create' && <Field label={l('Owner/repository', 'مالک/مخزن')}><input required dir="ltr" value={source} onChange={e => setSource(e.target.value)}/></Field>}
      {writes && <>
        <Field label={mode === 'create' ? l('Repository name', 'نام مخزن') : l('Title', 'عنوان')}><input required value={title} onChange={e => setTitle(e.target.value)}/></Field>
        {mode === 'createPull' && <><Field label={l('Source work path', 'مسیر کار مبدأ')}><input required value={head} onChange={e => setHead(e.target.value)}/></Field><Field label={l('Target work path', 'مسیر کار مقصد')}><input required value={base} onChange={e => setBase(e.target.value)}/></Field></>}
        <Field label={l('Description', 'توضیح')}><textarea value={body} onChange={e => setBody(e.target.value)}/></Field>
        {mode === 'create' && <label className="check"><input type="checkbox" checked={privateRepo} onChange={e => setPrivate(e.target.checked)}/>{l('Create as private. Clearing this makes it public.', 'مخزن خصوصی باشد. برداشتن تیک آن را عمومی می‌کند.')}</label>}
        <label className="check"><input type="checkbox" required checked={confirm} onChange={e => setConfirm(e.target.checked)}/>{l('I confirm sending these details to GitHub.', 'ارسال این اطلاعات به گیت‌هاب را تأیید می‌کنم.')}</label>
      </>}
      <button className="primary" disabled={busy}>{busy ? t('working') : writes ? l('Send to GitHub', 'ارسال به گیت‌هاب') : l('Load from GitHub', 'دریافت از گیت‌هاب')}</button>
      {result?.length === 0 && <Message>{l('No items returned.', 'موردی یافت نشد.')}</Message>}
      {result?.map((item, index) => <div className="provider-item" key={item.html_url ?? index}><strong>{item.full_name ?? item.title ?? item.name}</strong>{item.state && <span className="pill">{item.state}</span>}
        <p>{item.body}</p>{item.html_url && <input readOnly aria-label={l('GitHub link', 'پیوند گیت‌هاب')} value={item.html_url} dir="ltr" onFocus={e => e.target.select()}/>}</div>)}
    </form>
  </Modal>;
}
