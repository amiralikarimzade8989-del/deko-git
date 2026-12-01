import { useState } from 'react';
import { BookOpen, Download, FolderOpen, FolderPlus, Pin, PinOff, ShieldCheck } from 'lucide-react';
import { basename, call, failure, folder, type Profile, type Repo } from '../api';
import { DekuImage } from '../components/deku';
import { CardLink, Field, Message, Modal } from '../components/ui';
import { useLanguage } from '../i18n';
import { TourFormTip } from './live-tour';

export type Mode = 'open' | 'create' | 'clone';
export function Home({ profile, begin, open, signedIn, setup, tour, git, pin }: {
  profile: Profile; begin: (mode: Mode) => void; open: (path: string) => void; signedIn: boolean; setup: () => void; tour: () => void;
  git: string; pin: (path: string, pinned: boolean) => void;
}) {
  const { l, t } = useLanguage();
  return <div className="home-content">
    <div className="home-heading">
      <h1>{l('Projects', 'پروژه‌ها')}</h1>
      <span className="pill"><i className={git ? 'dot green' : 'dot'}/>{git ? l('Git detected', 'گیت آماده است') : l('Git setup', 'راه‌اندازی گیت')}</span>
    </div>
    <section className="welcome">
      <div className="welcome-copy">

        <h2>{l('Pick a folder to start', 'پوشهٔ پروژه را انتخاب کنید')}</h2>
        <p>{l('Open a project to see what changed and save versions as you work. Share them on GitHub when you’re ready.', 'تغییرات را ببینید، نسخه‌ها را ذخیره کنید و هر وقت آماده بودید آن‌ها را در گیت‌هاب به اشتراک بگذارید.')}</p>
        <div className="welcome-actions">
          <button data-tour="choose-folder" className="primary" onClick={() => begin('open')}><FolderOpen size={17}/>{l('Choose a folder', 'انتخاب پوشه')}</button>
          <button className="welcome-secondary" onClick={tour}><BookOpen size={17}/>{l('Take the tour', 'تور با دِکو')}</button>
          {!signedIn && <button className="welcome-secondary" onClick={setup}>{l('Sign in to GitHub', 'ورود به گیت‌هاب')}</button>}
        </div>
      </div>
      <div className="welcome-art"><DekuImage scene="hero" width={420} height={315}/></div>
    </section>
    <div className="actions-grid">
      <CardLink icon={<FolderOpen size={22}/>} title={t('open')} description={l('Pick a folder you already have', 'پوشه‌ای را که از قبل دارید انتخاب کنید')} onClick={() => begin('open')}/>
      <CardLink tourTarget="create-project" icon={<FolderPlus size={22}/>} title={t('create')} description={l('Start tracking a folder with Git', 'ردیابی یک پوشه را با گیت آغاز کنید')} onClick={() => begin('create')}/>
      <CardLink tourTarget="clone-project" icon={<Download size={22}/>} title={t('clone')} description={l('Download an online copy', 'یک نسخهٔ آنلاین دریافت کنید')} onClick={() => begin('clone')}/>
    </div>
    <section className="recent">
      <h2>{l('Recent projects', 'پروژه‌های اخیر')}</h2>
      {profile.recent.length === 0 ? <div className="recent-empty"><FolderOpen size={22}/><span>{l('Projects appear here after you open them.', 'پروژه‌ها پس از باز شدن در اینجا نمایش داده می‌شوند.')}</span></div> :
        profile.recent.map(repo => <div className="recent-row" key={repo.path}>
          <button className="row-main" onClick={() => open(repo.path)}><FolderOpen size={19}/><span><strong>{basename(repo.path)}</strong><small dir="ltr">{repo.path}</small></span></button>
          <button className="icon-button" onClick={() => pin(repo.path, !repo.pinned)} aria-label={repo.pinned ? l('Unpin', 'برداشتن سنجاق') : l('Pin', 'سنجاق کردن')}>{repo.pinned ? <PinOff size={17}/> : <Pin size={17}/>}</button>
        </div>)}
    </section>
  </div>;
}

export function ProjectForm({ guided, mode, close, onOpen, initialFolder = '', advanced, connected, signIn }: { guided?: boolean; mode: 'create' | 'clone'; close: () => void; onOpen: (repo: Repo) => void; initialFolder?: string; advanced: boolean; connected: boolean; signIn: () => void }) {
  const { l, t } = useLanguage();
  const [path, setPath] = useState(initialFolder);
  const [name, setName] = useState('');
  const [branch, setBranch] = useState(mode === 'create' ? 'main' : '');
  const [url, setUrl] = useState('');
  const [depth, setDepth] = useState(0);
  const [partial, setPartial] = useState(false);
  const [sparse, setSparse] = useState(false);
  const [readme, setReadme] = useState(false);
  const [providers, setProviders] = useState<{ full_name: string; clone_url: string; name: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit() {
    setBusy(true); setError('');
    try { onOpen(await call('project', { request: { mode, folder: path, name, branch, url, depth, partial, sparse, readme } })); }
    catch (e) { setError(failure(e).message); }
    finally { setBusy(false); }
  }
  return <Modal title={t(mode)} close={() => { if (!busy) close(); }}>
    <form className="dialog-body stack" onSubmit={event => { event.preventDefault(); void submit(); }}>
      <p>{mode === 'create' ? l('Create local version history in the selected folder.', 'تاریخچهٔ نسخه‌ها را در پوشهٔ انتخاب‌شده بسازید.') : l('Download a repository into a new folder on this computer.', 'مخزن را در یک پوشهٔ جدید روی این رایانه دریافت کنید.')}</p>
      {error && <Message error>{error}</Message>}
      {guided && <TourFormTip scene="folder">{path
        ? mode === 'clone' ? l('Paste the repository address in the outlined field and name the new folder below it.', 'نشانی مخزن را در کادر مشخص‌شده بچسبان و پایین آن نام پوشهٔ تازه را بنویس.')
          : l('Check the folder path above the final Create button. Select Create when you are ready.', 'مسیر پوشه را بررسی کن. وقتی آماده بودی، دکمهٔ نهایی «ساخت» را بزن.')
        : l('Start with the outlined Choose folder button below.', 'از دکمهٔ کادردار «انتخاب پوشه» در ادامه شروع کن.')}</TourFormTip>}
      <Field label={mode === 'clone' ? l('Parent folder', 'پوشهٔ بالادست') : l('Project folder', 'پوشهٔ پروژه')}>
        <span className="input-group"><input required readOnly value={path} dir="ltr"/><button className={guided && !path ? 'tour-form-target' : undefined} type="button" disabled={busy} onClick={() => void folder().then(p => { if (p) setPath(p); }).catch(e => setError(failure(e).message))}>{l('Choose folder', 'انتخاب پوشه')}</button></span>
      </Field>
      {mode === 'clone' && <>
        <Field label={l('Repository HTTPS or SSH address', 'نشانی HTTPS یا SSH مخزن')}><input className={guided && path && !url ? 'tour-form-target' : undefined} required value={url} dir="ltr" onChange={e => setUrl(e.target.value)} placeholder="https://github.com/owner/repository.git"/></Field>
        <button type="button" onClick={() => {
          if (!connected) { signIn(); return; }
          void call<typeof providers>('github_request', { request: { kind: 'list', page: 1 } }).then(setProviders).catch(e => setError(failure(e).message));
        }}>{connected ? l('Choose one of my GitHub projects', 'انتخاب از پروژه‌های گیت‌هاب من') : l('Sign in to see my GitHub projects', 'ورود برای دیدن پروژه‌های گیت‌هاب من')}</button>
        {providers.length > 0 && <Field label={l('GitHub repository', 'مخزن گیت‌هاب')}><select value={url} onChange={e => { const selected = providers.find(r => r.clone_url === e.target.value); if (selected) { setUrl(selected.clone_url); setName(selected.name); } }}>
          <option value="">{l('Choose a repository', 'انتخاب مخزن')}</option>{providers.map(r => <option key={r.full_name} value={r.clone_url}>{r.full_name}</option>)}
        </select></Field>}
        <Field label={l('New folder name', 'نام پوشهٔ جدید')}><input required value={name} onChange={e => setName(e.target.value)}/></Field>
      </>}
      {advanced && <Field label={mode === 'create' ? l('Initial work path', 'مسیر اولیهٔ کار') : l('Specific work path (optional)', 'مسیر خاص کار (اختیاری)')}><input value={branch} required={mode === 'create'} dir="ltr" onChange={e => setBranch(e.target.value)}/></Field>}
      {mode === 'create' ? <label className="check"><input type="checkbox" checked={readme} onChange={e => setReadme(e.target.checked)}/>{l('Add a README file', 'افزودن فایل README')}</label> :
        advanced && <details><summary>{l('Download options', 'گزینه‌های دریافت')}</summary>
          <Field label={l('History depth (0 = all)', 'عمق تاریخچه (۰ = همه)')}><input type="number" min={0} max={1000000} value={depth} onChange={e => setDepth(Number(e.target.value))}/></Field>
          <label className="check"><input type="checkbox" checked={partial} onChange={e => setPartial(e.target.checked)}/>{l('Download file contents on demand', 'دریافت محتوای فایل‌ها هنگام نیاز')}</label>
          <label className="check"><input type="checkbox" checked={sparse} onChange={e => setSparse(e.target.checked)}/>{l('Start with top-level files only', 'شروع با فایل‌های سطح اول')}</label>
        </details>}
      <div className="dialog-actions"><button type="button" onClick={close} disabled={busy}>{t('cancel')}</button><button className={guided && path && mode === 'create' ? 'primary tour-form-target' : 'primary'} disabled={busy}>{busy ? t('working') : t(mode)}</button></div>
    </form>
  </Modal>;
}

export function Trust({ repo, accept }: { repo: Repo; accept: () => void }) {
  const { l } = useLanguage();
  return <div className="empty-workspace"><div className="deku-trust"><DekuImage scene="folder" width={82} height={74}/><ShieldCheck size={23}/></div><h2>{l('Review this repository', 'این مخزن را بررسی کنید')}</h2>
    <p className="path-text" dir="ltr">{repo.path}</p>
    <p>{l('A Git configuration can run programs. Continue only if you trust this folder and its configuration.', 'پیکربندی گیت می‌تواند فیلترها، ابزارهای ورود و برنامه‌های خارجی را اجرا کند. اگر این پوشه مال خودتان است یا آن را از منبعی می‌شناسید، ادامه دهید.')}</p>
    <button data-tour="project-trust" className="primary" onClick={accept}>{l('I know this folder. Open it', 'این پوشه را می‌شناسم. بازش کن')}</button>
  </div>;
}
