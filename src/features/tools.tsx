import { useEffect, useState } from 'react';
import { BookOpen, ChevronRight, Wrench } from 'lucide-react';
import { call, failure, type Status } from '../api';
import type { Control, Form } from '../components/action-form';
import { Message } from '../components/ui';
import { useLanguage } from '../i18n';
import type { Inspect, Perform } from './changes';
import { parseCatalog, classifyCommand } from './catalog-model';

export function Tools({ status, run, inspect, ask, busy }: { status?: Status; run: Perform; inspect: Inspect; ask: (form: Form) => void; busy: boolean }) {
  const { l, t } = useLanguage();
  const [catalog, setCatalog] = useState(false);
  const [commands, setCommands] = useState<{ name: string; group: string; description: string }[]>([]);
  const [term, setTerm] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    if (!catalog) return;
    let live = true;
    call<string>('command_catalog').then(output => { if (live) setCommands(parseCatalog(output)); }).catch(e => { if (live) setError(failure(e).message); });
    return () => { live = false; };
  }, [catalog]);
  const a = (en: string, fa: string, optional = false): Control => ({ key: 'a', label: l(en, fa), optional });
  const b = (en: string, fa: string): Control => ({ key: 'b', label: l(en, fa) });
  const check = (en: string, fa: string): Control => ({ key: 'checked', label: l(en, fa), mode: 'check' });
  const index: Control = { key: 'index', label: l('Entry number (zero is newest)', 'شمارهٔ مورد (صفر جدیدترین است)'), mode: 'number' };
  const worktree: Control = { ...a('Worktree folder', 'پوشهٔ درخت کاری'), mode: 'folder' };
  const filePath: Control = a('Relative file path', 'مسیر نسبی فایل');
  const reference: Control = { ...a('Work path or commit ID', 'مسیر کار یا شناسهٔ نسخه'), default: 'HEAD' };
  const text: Control = { key: 'text', label: l('Contents', 'محتوا'), mode: 'area', optional: true };
  const list: [string, Form[]][] = [
    [l('Set work aside', 'کنار گذاشتن کار'), [
      { kind: 'stashes', title: l('List stashes', 'فهرست کارهای موقت'), read: true },
      { kind: 'stash', title: l('Set unfinished work aside', 'کنار گذاشتن کار ناتمام'), detail: l('Store selected and working changes temporarily and clear them from the worktree.', 'تغییرات انتخاب‌شده و کاری موقتاً ذخیره و از درخت کاری پاک می‌شوند.'), inputs: [a('Description', 'توضیح', true), check('Include untracked files', 'شامل فایل‌های ردیابی‌نشده')] },
      { kind: 'applyStash', title: l('Bring back unfinished work', 'بازگرداندن کار ناتمام'), inputs: [index, check('Remove the stash after a successful apply', 'حذف مورد پس از اعمال موفق')] },
      { kind: 'branchStash', title: l('Start a work path from a stash', 'شروع مسیر کار از تغییرات موقت'), inputs: [index, a('New branch name', 'نام شاخهٔ جدید')] },
      { kind: 'dropStash', title: l('Delete a stash', 'حذف تغییرات موقت'), detail: l('This deletes the saved stash entry and can permanently lose unfinished work.', 'این کار مورد ذخیره‌شده را حذف می‌کند و ممکن است کار ناتمام برای همیشه از دست برود.'), inputs: [index] },
    ]],
    [l('Tags and recovery', 'برچسب و بازیابی'), [
      { kind: 'tags', title: l('List tags', 'فهرست برچسب‌ها'), read: true },
      { kind: 'tag', title: l('Create tag', 'ساخت برچسب'), inputs: [a('Tag name', 'نام برچسب'), { ...b('Starting ref', 'مرجع شروع'), default: 'HEAD' }, { ...text, label: l('Tag message (optional)', 'پیام برچسب (اختیاری)') }, check('Sign with configured key', 'امضا با کلید تنظیم‌شده')] },
      { kind: 'verifyTag', title: l('Verify a tag signature', 'بررسی امضای برچسب'), read: true, inputs: [a('Tag name', 'نام برچسب')] },
      { kind: 'pushTag', title: l('Send tag online', 'ارسال برچسب به آنلاین'), detail: l('Publish the tag and the required Git objects to the selected connection.', 'برچسب و اشیای لازم گیت به اتصال انتخاب‌شده ارسال می‌شوند.'), inputs: [a('Online copy name', 'نام نسخهٔ آنلاین'), b('Tag name', 'نام برچسب')] },
      { kind: 'reflog', title: l('Review recent reference changes', 'مرور تغییرات اخیر مراجع'), read: true },
      { kind: 'revert', title: l('Undo a merge version', 'بازگردانی نسخهٔ ادغام'), inputs: [a('Full commit ID', 'شناسهٔ کامل نسخه'), b('Mainline parent number', 'شمارهٔ والد اصلی')] },
      { kind: 'cherryPick', title: l('Copy a version to the current path', 'کپی نسخه به مسیر فعلی'), inputs: [a('Full commit ID', 'شناسهٔ کامل نسخه')] },
    ]],
    [l('File rules and tracking', 'قواعد فایل و ردیابی'), [
      { kind: 'checkIgnore', title: l('Explain an ignored file', 'توضیح فایل نادیده‌گرفته‌شده'), read: true, inputs: [filePath] },
      { kind: 'writeRules', title: l('Write ignore rules', 'نوشتن قواعد نادیده‌گیری'), detail: l('Replace .gitignore in the project root. Copy any existing rules you want to keep.', 'فایل ‎.gitignore در ریشهٔ پروژه جایگزین می‌شود. قواعد موجود موردنیاز را کپی کنید.'), inputs: [text] },
      { kind: 'writeRules', title: l('Write attributes', 'نوشتن ویژگی‌ها'), detail: l('Replace .gitattributes in the project root.', 'فایل ‎.gitattributes در ریشهٔ پروژه جایگزین می‌شود.'), values: { checked: true }, inputs: [text] },
      { kind: 'moveFile', title: l('Move a tracked file', 'جابجایی فایل ردیابی‌شده'), inputs: [filePath,b('New relative path', 'مسیر نسبی جدید')] },
      { kind: 'removeFile', title: l('Remove a tracked file', 'حذف فایل ردیابی‌شده'), detail: l('Remove the file from Git’s index. By default, also remove it from disk.', 'فایل از انتخاب‌های گیت حذف می‌شود. در حالت پیش‌فرض از دیسک نیز حذف می‌شود.'), inputs: [filePath,check('Keep the file on disk', 'نگهداری فایل روی دیسک')] },
      { kind: 'lfs', title: l('Show Git LFS files', 'نمایش فایل‌های Git LFS'), read: true },
    ]],
    [l('Worktrees and large projects', 'درخت‌های کاری و پروژه‌های بزرگ'), [
      { kind: 'worktrees', title: l('List worktrees', 'فهرست درخت‌های کاری'), read: true },
      { kind: 'worktree', title: l('Add a worktree', 'افزودن درخت کاری'), inputs: [worktree,b('Existing work path', 'مسیر کار موجود')] },
      { kind: 'moveWorktree', title: l('Move worktree', 'جابجایی درخت کاری'), inputs: [worktree,{ ...b('New worktree folder', 'پوشهٔ درخت کاری جدید'), mode: 'folder' }] },
      { kind: 'lockWorktree', title: l('Lock or unlock worktree', 'قفل یا باز کردن قفل درخت کاری'), inputs: [worktree, check('Unlock instead', 'باز کردن قفل')] },
      { kind: 'removeWorktree', title: l('Remove worktree', 'حذف درخت کاری'), detail: l('Git removes the worktree folder if clean. Saved versions stay in the shared repository.', 'گیت پوشهٔ درخت کاری تمیز را حذف می‌کند. نسخه‌های ذخیره‌شده در مخزن مشترک می‌مانند.'), inputs: [worktree] },
      { kind: 'submodules', title: l('List submodules', 'فهرست زیرماژول‌ها'), read: true },
      { kind: 'updateSubmodules', title: l('Update submodules', 'به‌روزرسانی زیرماژول‌ها'), detail: l('Git may contact the submodule servers and check out the recorded versions.', 'گیت ممکن است به سرورهای زیرماژول وصل شود و نسخه‌های ثبت‌شده را دریافت کند.') },
      { kind: 'updateSubmodules', title: l('Sync submodule URLs', 'همگام‌سازی نشانی زیرماژول‌ها'), values: { checked: true } },
      { kind: 'addSubmodule', title: l('Add a submodule', 'افزودن زیرماژول'), inputs: [a('HTTPS or SSH address', 'نشانی HTTPS یا SSH'), b('Relative folder path', 'مسیر نسبی پوشه')] },
      { kind: 'sparseList', title: l('List selected sparse folders', 'فهرست پوشه‌های انتخابی'), read: true },
      { kind: 'sparse', title: l('Choose folders for a sparse worktree', 'انتخاب پوشه‌ها برای درخت کاری کم‌حجم'), inputs: [{ ...a('One relative folder per line', 'یک مسیر نسبی پوشه در هر خط'), mode: 'area' }] },
      { kind: 'sparse', title: l('Return to a full worktree', 'بازگشت به درخت کاری کامل'), values: { checked: true } },
    ]],
    [l('Patches and exports', 'وصله‌ها و خروجی‌ها'), [
      { kind: 'applyPatch', title: l('Check whether a patch applies', 'بررسی امکان اعمال وصله'), read: true, values: { checked: true }, inputs: [{ ...a('Patch file', 'فایل وصله'), mode: 'file' }] },
      { kind: 'applyPatch', title: l('Apply a patch to working files', 'اعمال وصله به فایل‌های کاری'), inputs: [{ ...a('Patch file', 'فایل وصله'), mode: 'file' }] },
      { kind: 'exportPatch', title: l('Export a commit patch', 'خروجی وصلهٔ نسخه'), inputs: [a('Full version ID', 'شناسهٔ کامل نسخه'), { ...b('New patch file', 'فایل وصلهٔ جدید'), mode: 'save', default: 'version.patch' }] },
      { kind: 'archive', title: l('Export a folder snapshot', 'خروجی تصویر پوشه'), inputs: [reference,{ ...b('New ZIP or TAR file', 'فایل جدید ZIP یا TAR'), mode: 'save', default: 'snapshot.zip' }] },
      { kind: 'bundle', title: l('Export a Git bundle', 'خروجی بستهٔ گیت'), inputs: [{ ...a('New bundle file', 'فایل بستهٔ جدید'), mode: 'save', default: 'repository.bundle' }] },
      { kind: 'verifyBundle', title: l('Verify a Git bundle', 'بررسی بستهٔ گیت'), read: true, inputs: [{ ...a('Bundle file', 'فایل بسته'), mode: 'file' }] },
    ]],
    [l('Configuration and maintenance', 'پیکربندی و نگهداری'), [
      { kind: 'identity', title: l('Show author identity', 'نمایش هویت نویسنده'), read: true },
      { kind: 'config', title: l('View common configuration', 'نمایش پیکربندی‌های رایج'), read: true },
      { kind: 'setConfig', title: l('Set local configuration', 'تنظیم پیکربندی محلی'), inputs: [{ ...a('Key', 'کلید'), mode: 'select',
        options: ['core.autocrlf','core.eol','pull.ff','pull.rebase','commit.gpgsign','init.defaultBranch'].map(key => ({ value: key, name: key })) },b('Value', 'مقدار')] },
      { kind: 'objects', title: l('Show repository size', 'نمایش اندازهٔ مخزن'), read: true },
      { kind: 'verifyObjects', title: l('Check repository integrity', 'بررسی یکپارچگی مخزن'), read: true },
      { kind: 'maintenance', title: l('Refresh the commit graph index', 'تازه‌سازی فهرست نمودار نسخه‌ها') },
      { kind: 'bisectStart', title: l('Find when behavior changed', 'یافتن زمان تغییر رفتار'), detail: l('Git checks out versions for you to inspect. Start from a clean folder.', 'گیت نسخه‌ها را برای بررسی شما باز می‌کند. با پوشهٔ کاری تمیز شروع کنید.'), inputs: [a('Known good ref', 'مرجع سالم'),b('Known bad ref', 'مرجع مشکل‌دار')] },
      ...['good','bad','skip','reset'].map((mark,i): Form => ({ kind: 'bisectMark', title: [
        l('Mark version good', 'علامت‌گذاری نسخهٔ سالم'), l('Mark version bad', 'علامت‌گذاری نسخهٔ مشکل‌دار'),
        l('Skip version', 'رد کردن نسخه'), l('Finish bisection', 'پایان جست‌وجوی دودویی'),
      ][i], values: { a: mark } })).filter(() => status?.state === 'bisecting'),
    ]],
  ];
  return <div className="page stack">
    <div className="page-intro"><h1>{t('tools')}</h1><p>{l('Use guided Git operations or look up specialist commands.', 'از عملیات راهنمایی‌شده استفاده کنید یا فرمان‌های تخصصی را پیدا کنید.')}</p></div>
    <div className="segments"><button aria-pressed={!catalog} onClick={() => setCatalog(false)}><Wrench size={16}/>{l('Guided tools', 'ابزارهای راهنمایی‌شده')}</button><button data-tour="command-catalog" aria-pressed={catalog} onClick={() => setCatalog(true)}><BookOpen size={16}/>{l('Command catalog', 'فهرست فرمان‌ها')}</button></div>
    {error && <Message error>{error}</Message>}
    {catalog ? <>
      <input placeholder={l('Find a Git command', 'پیدا کردن فرمان گیت')} aria-label={l('Find a Git command', 'پیدا کردن فرمان گیت')} value={term} onChange={e => setTerm(e.target.value)}/>
      <div className="panel">
        {commands.filter(c => (c.name + ' ' + c.description).toLowerCase().includes(term.toLowerCase())).map(c => {
          const mode = classifyCommand(c.name, c.group);
          return <div className="catalog-row" key={`${c.group}/${c.name}`}><code>git {c.name}</code><span>{c.description}</span><small>{mode === 'native' ? l('In app', 'در برنامه') : mode === 'deprecated' ? l('Deprecated', 'منسوخ') : l('Official guide', 'راهنمای رسمی')}</small>
            <button className="compact" onClick={() => void call('open_help', { page: c.name }).catch(e => setError(failure(e).message))}>{l('Read docs', 'مستندات')}</button></div>;
        })}
      </div>
    </> : status ? list.map(([group, forms]) => <section className="panel tool-section" key={group}>
      <h2>{group}</h2><div className="tool-grid">{forms.map(form => <button key={form.title} disabled={busy} onClick={() => {
        if (form.inputs?.length) ask(form);
        else if (form.read) void inspect({ kind: form.kind, ...form.values }, form.title);
        else void run({ kind: form.kind, ...form.values }, form.title, form.detail ?? l('This updates your selected repository.', 'این عملیات مخزن انتخاب‌شده را به‌روز می‌کند.'));
      }}>{form.title}<ChevronRight size={17}/></button>)}</div>
    </section>) : <Message>{l('Open and trust a repository to use its tools.', 'برای استفاده از ابزارها، مخزن را باز کرده و به آن اعتماد کنید.')}</Message>}
  </div>;
}
