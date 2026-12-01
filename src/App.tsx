import { lazy, Suspense, useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Activity, ArrowUpRight, BookOpen, ChevronDown, Cloud, FileDiff, FolderOpen, GitBranch, GitCommitHorizontal, Home as HomeIcon,
  Layers, PanelRightClose, PanelRightOpen, Plus, RefreshCw, Search, Settings as SettingsIcon, ShieldCheck, Wrench, X } from 'lucide-react';
import { MotionConfig, motion } from 'framer-motion';
import { getCurrentWebview } from '@tauri-apps/api/webview';
import { basename, call, failure, folder, git, native, type Account } from './api';
import { language, useLanguage } from './i18n';
import { Message, Modal } from './components/ui';
import { DekuCoach, DekuImage } from './components/deku';
import { ActionForm, type Form } from './components/action-form';
import { Home, ProjectForm, Trust, type Mode } from './features/projects';
import { Onboarding } from './features/onboarding';
import { Changes, type Draft, type Inspect, type Perform } from './features/changes';

import { Branches } from './features/branches';
import { Online } from './features/online';
import { Tools } from './features/tools';
import { Settings } from './features/settings';
import { LearningHub } from './features/learning';
import { LiveTour } from './features/live-tour';
import type { Destination } from './features/lessons';
import { useWorkspace } from './features/workspace';
import { Snapshots } from './features/snapshots';

const History = lazy(() => import('./features/history').then(module => ({ default: module.History })));
const nav = {
  home: HomeIcon, changes: FileDiff, history: GitCommitHorizontal, branches: GitBranch, online: Cloud,
  activity: Activity, tools: Wrench, help: BookOpen, settings: SettingsIcon,
};
type Page = keyof typeof nav;
const tourRevision = 'deku-live-tour-v1';
const requiresRepo = new Set<Page>(['changes','history','branches','online']);
type Confirm = { title: string; text: string; path: string; finish: (accepted: boolean) => void };

export function App() {
  const { t, l, fa } = useLanguage();
  const ws = useWorkspace();
  const { profile, tab, tabs, loaded, version, report, notice, setNotice, preference, refresh } = ws;
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [page, setPage] = useState<Page>('home');
  const [project, setProject] = useState<{ mode: 'create' | 'clone'; folder?: string }>();
  const [onboarding, setOnboarding] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [guideFocus, setGuideFocus] = useState<string>();
  const offeredTour = useRef(false);
  const [dialog, setDialog] = useState<Form>();
  const [confirm, setConfirm] = useState<Confirm>();
  const [preview, setPreview] = useState<{ title: string; text: string; loading?: boolean; error?: boolean }>();
  const [search, setSearch] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [historySearch, setHistorySearch] = useState('');
  const [schedule, setSchedule] = useState(false);
  const [aside, setAside] = useState(false);
  const [asideWidth, setAsideWidth] = useState(224);
  const [systemDark, setSystemDark] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches);
  const signedIn = Boolean(profile.settings.github);
  useEffect(() => {
    if (!native || !loaded || offeredTour.current) return;
    offeredTour.current = true;
    if (profile.settings.welcomeTour !== tourRevision) startTour();
  }, [loaded, profile.settings.welcomeTour]);

  function startTour() {
    setPage('home');
    setTourOpen(true);
  }

  function closeTour() {
    setTourOpen(false);
    if (profile.settings.welcomeTour !== tourRevision) void preference('welcomeTour', tourRevision).catch(report);
  }
  const advanced = profile.settings.mode === 'advanced';
  const reduced = profile.settings.motion === 'reduce';
  const dark = profile.settings.theme === 'dark' || (profile.settings.theme !== 'light' && systemDark);

  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)');
    const notify = () => setSystemDark(media.matches);
    media.addEventListener('change', notify);
    return () => media.removeEventListener('change', notify);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const lang = profile.settings.language ?? localStorage.getItem('deko-language') ?? 'en';
    root.lang = lang;
    root.dir = lang === 'fa' ? 'rtl' : 'ltr';
    root.dataset.theme = dark ? 'dark' : 'light';
    root.dataset.contrast = profile.settings.contrast ?? 'no';
    root.dataset.motion = profile.settings.motion ?? 'system';
    root.dataset.scale = profile.settings.scale ?? 'normal';
    root.dataset.accent = profile.settings.accent ?? 'neutral';
    localStorage.setItem('deko-language', lang);
    localStorage.setItem('deko-theme', profile.settings.theme ?? 'system');
    if (lang !== language.language) void language.changeLanguage(lang);
  }, [profile.settings, dark]);

  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey)) return;
      if (event.key.toLowerCase() === 'k') { event.preventDefault(); setSearch(open => !open); }
      if (event.key.toLowerCase() === 'r') {
        event.preventDefault();
        if (tab?.trusted && !tab.loading) void refresh(tab.path, tab.marker + 1);
      }
    };
    window.addEventListener('keydown', keydown);
    return () => window.removeEventListener('keydown', keydown);
  }, [tab, refresh]);

  const { open: openFolder, setPath, reload } = ws;
  const handleSignedIn = useCallback(async (account: Account) => {
    await reload();
    setOnboarding(false);
    setNotice({ text: '@' + account.login + ' · GitHub' });
  }, [reload, setNotice]);
  const open = useCallback((path: string) => {
    if (!version) { setOnboarding(true); return; }
    void openFolder(path).then(() => setPage('changes')).catch(value => {
      if (failure(value).code === 'not_repository') setProject({ mode: 'create', folder: path });
      else report(value);
    });
  }, [version, openFolder, report]);
  useEffect(() => {
    if (!native) return;
    let live = true;
    let stop: (() => void) | undefined;
    void getCurrentWebview().onDragDropEvent(event => {
      if (event.payload.type !== 'drop') return;
      if (!version) { setOnboarding(true); return; }
      if (event.payload.paths[0]) open(event.payload.paths[0]);
    }).then(unlisten => { if (live) stop = unlisten; else unlisten(); }).catch(report);
    return () => { live = false; stop?.(); };
  }, [open, version, report]);

  function begin(mode: Mode) {
    if (!loaded) return;
    if (!version) { setOnboarding(true); return; }
    if (mode === 'open') void folder().then(value => { if (value) open(value); }).catch(report);
    else setProject({ mode });
  }

  const inspect: Inspect = async (request, title) => {
    if (!tab?.trusted) return;
    setPreview({ title, text: t('working'), loading: true });
    try {
      const result = await git(tab.path, request);
      setPreview(old => old?.loading && old.title === title ? { title, text: result.text || l('Git returned no entries.', 'گیت موردی برنگرداند.') } : old);
    } catch (e) {
      setPreview(old => old?.loading && old.title === title ? { title, text: failure(e).message, error: true } : old);
    }
  };

  const run: Perform = async (request, title, text) => {
    if (!tab?.trusted || tab.loading) return false;
    if (text) {
      const accepted = await new Promise<boolean>(finish => setConfirm({ title, text, path: tab.path, finish }));
      if (!accepted) return false;
    }
    return ws.perform(tab, { ...request, confirmed: Boolean(text) }, info => {
      if (request.kind === 'commit' && info.code === 'identity') identity();
    });
  };

  function finishConfirm(accepted: boolean) {
    confirm?.finish(accepted);
    setConfirm(undefined);
  }

  function identity() {
    if (!tab) return;
    void git(tab.path, { kind: 'identity' }).then(result => {
      const current = result.text.trim().split(/\r?\n/).map(row => row.split('\t').at(-1));
      let account: Account | undefined;
      try { account = JSON.parse(profile.settings[`github.${profile.settings.github}`] ?? 'null') ?? undefined; } catch { /* Cached profile is optional. */ }
      setDialog({ kind: 'setIdentity', title: l('Who is saving this version?', 'چه کسی این نسخه را ذخیره می‌کند؟'),
        detail: l('Enter your name and email once for this folder. People you share your versions with can see them. Then choose Save version again.', 'برای این پوشه یک بار نام و ایمیل خود را وارد کنید. کسانی که نسخه‌هایتان را با آن‌ها به اشتراک می‌گذارید می‌توانند این اطلاعات را ببینند. سپس دوباره ذخیرهٔ نسخه را بزنید.'),
        inputs: [{ key: 'a', label: l('Author name', 'نام نویسنده'), default: current[0] || account?.name || '' }, { key: 'b', label: l('Author email', 'ایمیل نویسنده'), default: current[1] || account?.email || '' }],
      });
    }).catch(report);
  }

  function openGuide(id?: string) {
    setGuideFocus(id);
    setPage('help');
  }

  function openLesson(destination: Destination, requiresAdvanced?: boolean) {
    if (requiresAdvanced && !advanced) void preference('mode', 'advanced').catch(report);
    if (destination === 'folder' || destination === 'clone') {
      begin(destination === 'folder' ? 'open' : 'clone');
    } else if (destination === 'github') {
      setOnboarding(true);
    } else {
      selectPage(destination);
    }
  }

  const active = tab?.trusted ? tab.status : undefined;
  const sc = tab?.status;
  const unavailable = <div className="empty-workspace"><FolderOpen size={32}/><h2>{l('Open a project', 'یک پروژه باز کنید')}</h2><button data-tour="project-needed" className="primary" onClick={() => begin('open')}>{t('open')}</button></div>;
  let content: ReactNode;
  if (page === 'home') content = <Home profile={profile} begin={begin} open={open} signedIn={signedIn} setup={() => setOnboarding(true)} tour={startTour} git={version}
    pin={(path, pinned) => void call('pin', { path, pinned }).then(ws.reload).catch(report)}/>;
  else if (page === 'settings') content = <Settings profile={profile} version={version} save={preference} setup={() => setOnboarding(true)} refresh={ws.reload} report={report}/>;
  else if (page === 'help') content = <LearningHub onTour={startTour} onOpen={openLesson} focusLesson={guideFocus}/>;
  else if (page === 'activity') content = <div className="page stack"><div className="page-intro"><h1 data-tour="activity-log">{t('activity')}</h1><p>{l('Recent operations on this device.', 'عملیات اخیر روی این دستگاه.')}</p></div>
    <div className="panel">{profile.activity.length === 0 && <p className="panel-empty">{l('No Git operations recorded yet.', 'هنوز عملیاتی ثبت نشده است.')}</p>}
      {profile.activity.map((item, i) => <div className="activity-row" key={i}><span className={item.success ? 'dot green' : 'dot red'}/><strong dir="ltr">{item.operation}</strong><span>{basename(item.path)}</span>
        <small>{new Date(item.time).toLocaleString(fa ? 'fa' : 'en')}</small><span>{item.success ? l('Succeeded', 'موفق') : l('Failed', 'ناموفق')}</span></div>)}</div></div>;
  else if (page === 'tools') content = <Tools status={active} run={run} inspect={inspect} ask={setDialog} busy={Boolean(tab?.loading)}/>;
  else if (!tab) content = unavailable;
  else if (!tab.trusted) content = <Trust repo={tab} accept={() => void ws.trust(tab, true)}/>;
  else if (!active) content = <div className="empty-workspace">{tab.error ? <Message error>{failure(tab.error).message}</Message> : <p>{t('working')}</p>}
    {tab.error != null && <button onClick={() => void refresh(tab.path)}>{t('refresh')}</button>}</div>;
  else if (page === 'changes') content = tab.bare ? <div className="empty-workspace"><Layers size={29}/><h2>{l('Bare Git repository', 'مخزن بدون پوشهٔ کاری')}</h2>
    <p>{l('This repository has saved versions and no working folder.', 'این مخزن نسخه‌های ذخیره‌شده دارد و پوشهٔ کاری ندارد.')}</p><button onClick={() => setPage('history')}>{t('history')}</button></div> :
    <Changes path={tab.path} status={active} run={run} inspect={inspect} busy={Boolean(tab.loading)} dark={dark} advanced={advanced} identity={identity} draft={drafts[tab.path] ?? {}} refresh={() => void refresh(tab.path, tab.marker + 1)}
      changeDraft={change => setDrafts(old => ({ ...old, [tab.path]: { ...old[tab.path], ...change } }))}/>;
  else if (page === 'history') content = <History path={tab.path} revision={active.oid} inspect={inspect} run={run} advanced={advanced} ask={setDialog} openSearch={historySearch}/>;
  else if (page === 'branches') content = <Branches path={tab.path} marker={tab.marker} advanced={advanced} busy={Boolean(tab.loading)} inspect={inspect} run={run} ask={setDialog}/>;
  else content = <Online connected={signedIn} signIn={() => setOnboarding(true)} path={tab.path} status={active} marker={tab.marker} advanced={advanced} busy={Boolean(tab.loading)} inspect={inspect} run={run} ask={setDialog}/>;

  function selectPage(next: Page) {
    if (next === 'help') setGuideFocus(undefined);
    if (next === 'history') setHistorySearch('');
    setPage(next);
  }
  const appPages: Page[] = ['home','changes','history','branches','online', ...(advanced ? ['activity', 'tools'] as const : page === 'tools' || page === 'activity' ? [page] : [])];
  const pageButton = (item: Page) => {
    const Icon = nav[item];
    return <button key={item} className="nav-item" data-tour={`nav-${item}`} aria-label={t(item)} aria-current={page === item ? 'page' : undefined} onClick={() => selectPage(item)}><Icon size={18}/><span>{t(item)}</span></button>;
  };

  return <MotionConfig reducedMotion={reduced ? 'always' : 'user'}>
    <div className={aside ? 'shell' : 'shell no-aside'} style={{ '--context-width': asideWidth + 'px' } as CSSProperties}>
      <aside className="rail">
        <button className="brand" onClick={() => setPage('home')}><DekuImage scene="portrait" width={32} height={32}/><span>DeKo <strong>Git</strong></span></button>
        <div className="rail-workspace"><span>{l('Workspace', 'فضای کار')}</span><button className="icon-button" aria-label={t('open')} title={t('open')} onClick={() => begin('open')}><Plus size={18}/></button></div>
        <nav aria-label={l('Workspace pages', 'صفحه‌های فضای کار')}>{appPages.map(pageButton)}</nav>
        <div className="rail-bottom"><nav aria-label={l('Application pages', 'صفحه‌های برنامه')}>{['help','settings'].map(item => pageButton(item as Page))}</nav>
          <div className="rail-account"><span className="avatar">{(profile.settings.github?.[0] ?? 'D').toUpperCase()}</span><span><strong dir="auto">{profile.settings.github || 'DeKo Git'}</strong><small>{profile.settings.github ? 'GitHub' : l('Local workspace', 'فضای کار محلی')}</small></span></div>
        </div>
      </aside>

      <header className="topbar"><div className="breadcrumb"><span>{l('Workspace', 'فضای کار')}</span><span>/</span><strong>{requiresRepo.has(page) && tab ? basename(tab.path) : t(page)}</strong></div>
        <button data-tour="workspace-search" className="top-search" aria-label={l('Search projects or actions', 'جست‌وجوی پروژه یا عملیات')} onClick={() => { setSearchText(''); setSearch(true); }}><Search size={16}/><span>{l('Search projects or actions', 'جست‌وجوی پروژه یا عملیات')}</span><kbd>Ctrl K</kbd></button>
        <button onClick={() => void preference('language', fa ? 'en' : 'fa').catch(report)} aria-label={l('Switch to Persian', 'تغییر زبان به انگلیسی')}>{fa ? 'English' : 'فارسی'}</button>
        <button data-tour="workspace-mode" className="mode-control" onClick={() => void preference('mode', advanced ? 'beginner' : 'advanced').catch(report)} title={l('Toggle workspace mode', 'تغییر حالت فضای کار')}>{advanced ? t('advanced') : t('beginner')}<ChevronDown size={14}/></button>
        <button className="icon-button aside-toggle" aria-label={aside ? l('Hide project panel', 'پنهان کردن پنل پروژه') : l('Show project panel', 'نمایش پنل پروژه')} onClick={() => setAside(!aside)}>{aside ? <PanelRightClose size={18}/> : <PanelRightOpen size={18}/>}</button>
      </header>

      <main className="main">
        {tabs.length > 0 && <div className="tabs" aria-label={l('Open projects', 'پروژه‌های باز')}>
          {tabs.map(item => <div className={item.path === tab?.path ? 'tab active' : 'tab'} key={item.path}>
            <button data-tour={item.path === tab?.path ? 'project-tab' : undefined} aria-pressed={item.path === tab?.path} onClick={() => { setPath(item.path); setPage('changes'); }} title={item.path}>
              <FolderOpen size={15}/><span>{basename(item.path)}</span>{item.status && item.status.files.length > 0 && <small>{item.status.files.length}</small>}
            </button><button className="icon-button" disabled={item.loading} aria-label={t('close') + ' ' + basename(item.path)} onClick={() => ws.remove(item.path)}><X size={14}/></button>
          </div>)}
          <button className="icon-button" aria-label={t('open')} onClick={() => begin('open')}><Plus size={17}/></button>
        </div>}
        {(notice || tab?.error != null && Boolean(active)) && <div className="notice">
          <Message error={notice?.error ?? true}>
            <div className="inline"><span>{notice ? (notice.text === '✓' ? l('Git operation completed.', 'عملیات گیت انجام شد.') : notice.text) : failure(tab?.error).message}</span>
              {notice && <button className="icon-button" aria-label={t('close')} onClick={() => setNotice(undefined)}><X size={16}/></button>}</div>
          </Message>
        </div>}
        <DekuCoach page={page} openLesson={openGuide}/>
        <motion.div className="main-page" key={page + (requiresRepo.has(page) ? tab?.path ?? '' : '')}
          initial={{ opacity: reduced ? 1 : 0.83 }} animate={{ opacity: 1 }} transition={{ duration: reduced ? 0 : 0.13 }}> <Suspense fallback={<p className="page">{t('working')}</p>}>{content}</Suspense></motion.div>
      </main>

      {aside && <aside className="context">
        <div className="context-resize" role="separator" aria-orientation="vertical" aria-label={l('Resize project panel', 'تغییر اندازهٔ پنل پروژه')}
          aria-valuemin={168} aria-valuemax={360} aria-valuenow={asideWidth} tabIndex={0} onPointerDown={event => {
            event.currentTarget.setPointerCapture(event.pointerId);
          }} onPointerMove={event => {
            if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
            setAsideWidth(Math.max(168, Math.min(360, fa ? event.clientX : window.innerWidth - event.clientX)));
          }} onKeyDown={event => {
            if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
            event.preventDefault();
            const sign = (event.key === 'ArrowLeft' ? 1 : -1) * (fa ? -1 : 1);
            setAsideWidth(width => Math.max(168, Math.min(360, width + sign * 12)));
          }}/>
        {tab ? <>
          <h2>{l('Project details', 'جزئیات پروژه')}</h2><div className="context-project"><FolderOpen size={19}/><strong>{basename(tab.path)}</strong></div>
          <p className="path-text" dir="ltr">{tab.path}</p><div className="context-facts">
            <span><GitBranch size={15}/>{l('Work path', 'مسیر کار')}</span><strong dir="auto">{sc?.branch ?? (sc?.oid ? 'HEAD' : '—')}</strong>
            <span><Layers size={15}/>{l('Changes', 'تغییرات')}</span><strong>{sc?.files.length ?? '—'}</strong>
            <span><ShieldCheck size={15}/>{l('Trust', 'اعتماد')}</span><strong>{tab.trusted ? l('Trusted', 'قابل اعتماد') : l('Review', 'بازبینی')}</strong>
          </div>
          {tab.trusted && <><button className="context-link" disabled={tab.loading} onClick={() => void refresh(tab.path, tab.marker + 1)}><RefreshCw size={15}/>{t('refresh')}</button>
            <button className="context-link" disabled={tab.loading} onClick={() => setPage('online')}><Cloud size={15}/>{t('online')}</button>
            {advanced && <details><summary>{l('Open in another tool', 'باز کردن با ابزار دیگر')}</summary>
              {[['folder', l('File manager', 'مدیر فایل')], ['terminal', l('Terminal', 'پایانه')], ['vscode', 'VS Code'], ['cursor', 'Cursor'], ['zed', 'Zed']].map(([tool, name]) =>
                <button className="context-link" key={tool} onClick={() => {
                  const approved = window.confirm(l(`Open ${basename(tab.path)} in ${name}? The external program may read files or load project settings.`, `پروژهٔ ${basename(tab.path)} در ${name} باز شود؟ برنامهٔ خارجی می‌تواند فایل‌ها یا تنظیمات پروژه را بخواند.`));
                  if (approved) void call('open_tool', { path: tab.path, tool, confirmed: approved }).catch(report);
                }}>{name}</button>)}</details>}
            {advanced && !tab.bare && <button className="context-link" onClick={() => setSchedule(true)}><Activity size={15}/>{l('Automatic snapshots', 'نسخه‌های خودکار')}</button>}
            <button className="context-link" onClick={() => void ws.trust(tab, false)}><ShieldCheck size={15}/>{l('Revoke trust', 'لغو اعتماد')}</button></>}
        </> : <>
          <div className="context-guide"><span className="card-icon"><BookOpen size={20}/></span><h2>{l('New to Git?', 'با گیت تازه آشنا شده‌اید؟')}</h2>
            <p>{l('Learn how saving versions, working on branches and sharing changes fit together.', 'با ارتباط ذخیرهٔ نسخه‌ها، کار روی شاخه‌ها و اشتراک تغییرات آشنا شوید.')}</p>
            <button className="context-link" onClick={() => setPage('help')}>{l('Open the guide', 'باز کردن راهنما')}<ArrowUpRight size={15}/></button></div>
        </>}
      </aside>}
      <footer className="statusbar"><span><i className={tab?.loading ? 'dot amber' : 'dot green'}/>{tab?.loading ? t('working') : t('ready')}</span>
        {tab?.loading && <button className="text-button" onClick={() => void call('cancel', { path: tab.path }).catch(report)}>{t('cancel')}</button>}
        {sc?.branch && <span dir="auto"><GitBranch size={13}/>{sc.branch}</span>}<span className="version" dir="ltr">{version}</span></footer>
    </div>

    {tourOpen && <LiveTour page={page} paused={Boolean(schedule || project || onboarding || dialog || confirm || preview || search)}
      onNavigate={selectPage} onClose={closeTour}/>}
    {schedule && tab?.trusted && <Snapshots path={tab.path} close={() => setSchedule(false)}/>}
    {project && <ProjectForm guided={tourOpen} mode={project.mode} initialFolder={project.folder} advanced={advanced} connected={signedIn} signIn={() => setOnboarding(true)} close={() => setProject(undefined)} onOpen={repo => { setProject(undefined); ws.add(repo); setPage('changes'); }}/>}
    {onboarding && <Onboarding guided={tourOpen} git={version} onClose={() => setOnboarding(false)} onDone={handleSignedIn}/>}
    {dialog && <ActionForm form={dialog} close={() => setDialog(undefined)} run={run} inspect={inspect}/>}
    {confirm && <Modal title={confirm.title} close={() => finishConfirm(false)}><div className="dialog-body stack">
      <p className="path-text" dir="ltr">{confirm.path}</p><p className="multiline">{confirm.text}</p>
      <div className="dialog-actions"><button onClick={() => finishConfirm(false)}>{t('cancel')}</button><button className="primary" onClick={() => finishConfirm(true)}>{confirm.title}</button></div>
    </div></Modal>}
    {preview && <Modal title={preview.title} close={() => setPreview(undefined)}><div className="dialog-body">{preview.error ? <Message error>{preview.text}</Message> : <pre className="preview-output" dir="ltr">{preview.text}</pre>}</div></Modal>}
    {search && <Modal title={l('Search workspace', 'جست‌وجوی فضای کار')} close={() => setSearch(false)}><div className="dialog-body stack">
      <input autoFocus value={searchText} onChange={e => setSearchText(e.target.value)} aria-label={l('Search projects or actions', 'جست‌وجوی پروژه یا عملیات')} placeholder={l('Project, file, version or action', 'پروژه، فایل، نسخه یا عملیات')}/>
      <div className="search-results">{(Object.keys(nav) as Page[]).filter(key => (t(key) + ' ' + key + ' ' + (key === 'branches' ? 'git branch switch' : key === 'changes' ? 'staging commit save restore' : key === 'online' ? 'remote fetch push pull sync' : '')).toLowerCase().includes(searchText.toLowerCase()))
        .map(item => <button key={item} onClick={() => { setSearch(false); selectPage(item); }}>{t(item)}</button>)}
        {profile.recent.filter(repo => repo.path.toLowerCase().includes(searchText.toLowerCase())).map(repo => <button key={repo.path} onClick={() => { setSearch(false); open(repo.path); }}><FolderOpen size={17}/>{basename(repo.path)}</button>)}
        {tab?.trusted && searchText && <button onClick={() => { setHistorySearch(searchText); setSearch(false); setPage('history'); }}>{l('Search saved version messages', 'جست‌وجوی پیام نسخه‌های ذخیره‌شده')}</button>}
      </div>
    </div></Modal>}
  </MotionConfig>;
}
