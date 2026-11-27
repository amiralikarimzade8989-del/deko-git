import { GitFork, LockKeyhole, Monitor, ShieldCheck } from 'lucide-react';
import { call, type Account, type Profile } from '../api';
import { useLanguage } from '../i18n';
import { Updates } from './updates';

export function Settings({ profile, version, save, setup, refresh, report }: {
  profile: Profile; version: string; save: (key: string, value: string) => Promise<void>; setup: () => void; refresh: () => Promise<void>; report: (error: unknown) => void;
}) {
  const { t, l } = useLanguage();
  const s = profile.settings;
  const accounts = Object.entries(s).flatMap(([key, value]) => {
    if (!key.startsWith('github.') || !value) return [];
    try { return [JSON.parse(value) as Account]; } catch { return []; }
  });
  const set = (key: string, value: string) => void save(key, value).catch(report);
  return <div className="page stack">
    <div className="page-intro"><h1>{t('settings')}</h1><p>{l('Customize your workspace and connected accounts.', 'فضای کار و حساب‌های متصل را تنظیم کنید.')}</p></div>
    <section className="panel settings-section"><h2><Monitor size={20}/>{l('Appearance and accessibility', 'ظاهر و دسترس‌پذیری')}</h2>
      <label className="setting-row">{l('Theme', 'پوسته')}<select value={s.theme ?? 'system'} onChange={e => set('theme', e.target.value)}><option value="system">{l('Follow system', 'طبق سیستم')}</option><option value="light">{l('Light', 'روشن')}</option><option value="dark">{l('Dark', 'تیره')}</option></select></label>
      <label className="setting-row">{l('Language', 'زبان')}<select value={s.language ?? 'en'} onChange={e => set('language', e.target.value)}><option value="en">English</option><option value="fa">فارسی</option></select></label>
      <label className="setting-row">{l('Text size', 'اندازهٔ متن')}<select value={s.scale ?? 'normal'} onChange={e => set('scale', e.target.value)}><option value="normal">{l('Normal', 'عادی')}</option><option value="large">{l('Large', 'بزرگ')}</option></select></label>
      <label className="setting-row">{l('Accent', 'رنگ تأکیدی')}<select value={s.accent ?? 'neutral'} onChange={e => set('accent', e.target.value)}><option value="neutral">{l('Neutral', 'خنثی')}</option><option value="blue">{l('Blue', 'آبی')}</option></select></label>
      <label className="setting-row">{l('High contrast', 'کنتراست زیاد')}<input type="checkbox" checked={s.contrast === 'yes'} onChange={e => set('contrast', e.target.checked ? 'yes' : 'no')}/></label>
      <label className="setting-row">{l('Reduce motion', 'کاهش حرکت')}<input type="checkbox" checked={s.motion === 'reduce'} onChange={e => set('motion', e.target.checked ? 'reduce' : 'system')}/></label>
      <label className="setting-row">{l('Workspace mode', 'حالت فضای کار')}<select value={s.mode ?? 'beginner'} onChange={e => set('mode', e.target.value)}><option value="beginner">{t('beginner')}</option><option value="advanced">{t('advanced')}</option></select></label>
    </section>
    <section className="panel settings-section"><h2><GitFork size={20}/>{l('Accounts', 'حساب‌ها')}</h2>
      {accounts.map(account => <div className="setting-row" key={account.login}><span dir="ltr">{account.login}</span><div className="inline">
        {s.github === account.login ? <span className="pill">{l('Active', 'فعال')}</span> : <button onClick={() => void call('account_select', { login: account.login }).then(refresh).catch(report)}>{l('Use account', 'استفاده از حساب')}</button>}
        <button onClick={() => void call('disconnect', { login: account.login }).then(refresh).catch(report)}>{l('Disconnect', 'قطع اتصال')}</button>
      </div></div>)}
      <button onClick={setup}>{l('Connect GitHub account', 'اتصال حساب گیت‌هاب')}</button>
      <p className="muted">{l('Git transfers use your Git HTTPS credential helper or SSH setup. Provider login enables GitHub’s repository tools.', 'انتقال با گیت از ابزار اعتبار HTTPS یا تنظیمات SSH استفاده می‌کند. ورود به ارائه‌دهنده، ابزارهای مخزن گیت‌هاب را فعال می‌کند.')}</p>
    </section>
    <section className="panel settings-section"><h2><LockKeyhole size={20}/>{l('Git and privacy', 'گیت و حریم خصوصی')}</h2>
      <p dir="ltr">{version || l('Git not detected', 'گیت یافت نشد')} · DeKo Git 0.1.0</p>
      <p>{l('DeKo Git does not collect telemetry. Account secrets are kept in the system credential store. Activity is kept on this device.', 'دکو گیت دادهٔ تله‌متری جمع نمی‌کند. رازهای حساب در مخزن امن سیستم و فعالیت‌ها روی این دستگاه نگهداری می‌شوند.')}</p>
      <p><kbd>Ctrl</kbd> + <kbd>K</kbd> {l('opens search.', 'جست‌وجو را باز می‌کند.')} <kbd>Ctrl</kbd> + <kbd>R</kbd> {l('refreshes Git status.', 'وضعیت گیت را تازه می‌کند.')}</p>
    </section>
    <Updates/>
    <section className="panel settings-section"><h2><ShieldCheck size={20}/>{l('Repository trust', 'اعتماد به مخزن')}</h2><p>{l('Trust lasts until DeKo Git closes or you revoke it from the project sidebar.', 'اعتماد تا بستن برنامه یا لغو آن از نوار کناری پروژه باقی می‌ماند.')}</p></section>
  </div>;
}

export function Guide() {
  const { l } = useLanguage();
  const articles = [
    [l('Local and online', 'محلی و آنلاین'), l('Git stores work in a folder on your computer. Save version keeps a local copy in its history. Send online uploads the saved versions to an online copy you chose.', 'گیت کار را در پوشه‌ای روی رایانه نگه می‌دارد. ذخیرهٔ نسخه آن را در تاریخچهٔ محلی ثبت می‌کند. ارسال آنلاین نسخه‌های ذخیره‌شده را در مقصد انتخابی بارگذاری می‌کند.')],
    [l('Choose changes and save', 'انتخاب تغییرات و ذخیره'), l('Select files or sections under Changes, then write a short summary. The selected changes are the ones Git puts in the new version.', 'فایل‌ها یا بخش‌ها را در صفحهٔ تغییرات انتخاب کنید و خلاصه‌ای بنویسید. گیت تغییرات انتخاب‌شده را در نسخهٔ جدید قرار می‌دهد.')],
    [l('Work paths', 'مسیرهای کار'), l('A branch points to the latest saved version on a work path. Create one from an existing version, switch to it and save changes independently.', 'شاخه به آخرین نسخهٔ ذخیره‌شده در مسیر کار اشاره دارد. از نسخه‌ای موجود شاخه بسازید، به آن بروید و تغییرات را جداگانه ذخیره کنید.')],
    [l('Conflicts', 'تعارض‌ها'), l('Git pauses when it cannot combine a file automatically. Review the base and both sides, choose or edit a result, then continue the operation.', 'وقتی گیت نتواند فایل را خودکار ترکیب کند متوقف می‌شود. پایه و دو طرف را مرور کنید، نتیجه را انتخاب یا ویرایش کنید و عملیات را ادامه دهید.')],
    [l('Recovery', 'بازیابی'), l('Use History to reverse a saved version with a new version. In Advanced mode, recent reference changes help find old saved versions after a reset. Working edits require a separate backup.', 'از تاریخچه برای برگرداندن یک نسخه با نسخه‌ای جدید استفاده کنید. در حالت پیشرفته، تغییرات اخیر مراجع به یافتن نسخه‌های پیش از بازنشانی کمک می‌کند. ویرایش‌های ذخیره‌نشده به پشتیبان جدا نیاز دارند.')],
    [l('Publishing', 'انتشار'), l('Check the remote address and visibility before sending. GitHub, GitLab, Bitbucket and other Git servers have their own terms and account limits. Local Git and DeKo Git are free.', 'قبل از ارسال، نشانی و سطح دسترسی مقصد را بررسی کنید. گیت‌هاب، گیت‌لب، بیت‌باکت و دیگر سرورها شرایط و محدودیت‌های حساب خود را دارند. گیت محلی و دکو گیت رایگان‌اند.')],
  ];
  return <div className="page stack"><div className="page-intro"><h1>{l('Git guide', 'راهنمای گیت')}</h1></div><div className="panel settings-section">{articles.map(([title, text]) => <details className="guide-item" key={title}><summary>{title}</summary><p>{text}</p></details>)}</div></div>;
}
