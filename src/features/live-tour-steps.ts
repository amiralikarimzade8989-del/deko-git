import type { DekuScene } from '../components/deku';
import type { Words } from './lessons';

export type TourPage = 'home' | 'changes' | 'history' | 'branches' | 'online' | 'activity' | 'tools' | 'help' | 'settings';

export type TourStep = {
  page: TourPage;
  target: string;
  title: Words;
  instruction: Words;
  fallback?: { target: string; text: Words };
};

export const tourScenes: Record<TourPage, DekuScene> = {
  home: 'folder', changes: 'changes', history: 'save', branches: 'paths', online: 'online',
  activity: 'save', tools: 'changes', help: 'welcome', settings: 'welcome',
};

export const liveSteps: readonly TourStep[] = [
  {
    page: 'home', target: 'choose-folder', title: ['Choose a folder', 'انتخاب پوشه'],
    instruction: ['Look at the green button under the home heading. Click it, choose a folder you recognize, then confirm in the Windows picker. If the folder is new to Git, DeKo offers to set it up.',
      'دکمهٔ سبز زیر عنوان صفحهٔ خانه را بزن. در پنجرهٔ ویندوز، پوشه‌ای را که می‌شناسی انتخاب و تأیید کن. اگر پوشه هنوز گیت ندارد، دِکو پیشنهاد می‌دهد آن را آماده کنی.'],
  },
  {
    page: 'home', target: 'create-project', title: ['Start tracking a project', 'ساخت پروژه'],
    instruction: ['Click this card below the welcome area. Pick a folder in the form. README is an optional introduction file. The final Create button starts the local history.',
      'روی این کارت زیر بخش خوش‌آمدگویی بزن. در فرم، پوشهٔ پروژه را انتخاب کن. README فایل اختیاری معرفی پروژه است. دکمهٔ نهایی «ساخت» تاریخچهٔ محلی را آماده می‌کند.'],
  },
  {
    page: 'home', target: 'clone-project', title: ['Download an online project', 'دریافت پروژهٔ آنلاین'],
    instruction: ['This card opens the download form. Pick where the new folder should go, paste the repository address, and give the new folder a name. Use Download to start copying the project.',
      'این کارت فرم دریافت را باز می‌کند. محل ساخت پوشهٔ تازه را انتخاب کن، نشانی مخزن را بچسبان و برای پوشه نام بگذار. با «دریافت» کپی پروژه شروع می‌شود.'],
  },
  {
    page: 'settings', target: 'github-account', title: ['Connect a GitHub account', 'ورود به گیت‌هاب'],
    instruction: ['Click this button under Accounts. In the window that opens, choose Continue with GitHub and wait for the one-time code. Then choose Copy code and open GitHub and confirm in your own browser.',
      'این دکمه در بخش «حساب‌ها» است. در پنجره‌ای که باز می‌شود «ادامه با گیت‌هاب» را بزن و منتظر کد یک‌بارمصرف بمان. بعد «کپی کد و باز کردن گیت‌هاب» را بزن و در مرورگر خودت دسترسی را تأیید کن.'],
  },
  {
    page: 'home', target: 'project-tab', title: ['Switch open projects', 'جابه‌جایی بین پروژه‌ها'],
    instruction: ['Each open project has a tab below the top bar. Click the project name to switch and see its changes. The plus beside the tabs opens another folder.',
      'هر پوشهٔ باز زیر نوار بالا یک زبانه دارد. روی نام پروژه بزن تا به همان پروژه بروی و تغییراتش را ببینی. به‌علاوهٔ کنار زبانه‌ها یک پوشهٔ دیگر باز می‌کند.'],
    fallback: { target: 'choose-folder', text: ['Open a folder here. Its tab will appear right below the top bar.', 'از همین دکمه یک پوشه باز کن. زبانهٔ آن درست زیر نوار بالا ظاهر می‌شود.'] },
  },
  {
    page: 'changes', target: 'nav-changes', title: ['Open Changes', 'باز کردن تغییرات'],
    instruction: ['Use Changes in the side menu whenever you want to see what was edited in your open project.',
      'هر وقت خواستی ببینی چه چیزهایی در پروژهٔ باز تغییر کرده، از منوی کناری روی «تغییرات» بزن.'],
  },
  {
    page: 'changes', target: 'changed-file', title: ['Inspect a changed file', 'دیدن تغییرات یک فایل'],
    instruction: ['Click the file name in the list. The preview beside or below the list shows what was added or removed. For example, click README.md to inspect an edit to the introduction.',
      'روی نام فایل در فهرست بزن. پیش‌نمایش کنار یا زیر فهرست، سطرهای اضافه و حذف‌شده را نشان می‌دهد. مثلاً روی README.md بزن تا ویرایش متن معرفی را ببینی.'],
    fallback: { target: 'changes-refresh', text: ['Save an edit in the project folder, then use this Refresh button to find the changed file.', 'یک فایل را در پوشهٔ پروژه ویرایش و ذخیره کن. بعد همین دکمهٔ «تازه‌سازی» را بزن تا فایل تغییرکرده دیده شود.'] },
  },
  {
    page: 'changes', target: 'choose-change', title: ['Choose files for this version', 'انتخاب فایل‌ها برای نسخه'],
    instruction: ['Tick the box beside each file that belongs in this save. Use Choose all above the list when all edits belong together. The preview lets you check your choices first.',
      'کنار هر فایلی که می‌خواهی در این نسخه ذخیره شود تیک بزن. اگر همهٔ ویرایش‌ها مربوط به همین کارند، بالای فهرست «انتخاب همه» را بزن. اول می‌توانی پیش‌نمایش را بررسی کنی.'],
    fallback: { target: 'changes-refresh', text: ['When you have a changed file, refresh here. The checkbox appears beside its name.', 'وقتی فایلی را تغییر دادی، از اینجا تازه‌سازی کن. کادر تیک کنار نام فایل ظاهر می‌شود.'] },
  },
  {
    page: 'changes', target: 'version-name', title: ['Name this version', 'نام‌گذاری نسخه'],
    instruction: ['Type a brief description in this box below the file list, such as “Update the introduction”. In History, you can later search for these exact words.',
      'در این کادر زیر فهرست فایل‌ها یک توضیح کوتاه بنویس، مثلاً «متن معرفی را به‌روز کردم». بعداً در تاریخچه می‌توانی همین عبارت را جست‌وجو کنی.'],
  },
  {
    page: 'changes', target: 'save-version', title: ['Save a version', 'ذخیرهٔ نسخه'],
    instruction: ['The green button below the name field saves the selected files on this computer. If it is disabled, choose at least one file, add a name, and resolve any pending conflicts. You can see the result in History.',
      'دکمهٔ سبز زیر کادر نام، فایل‌های انتخاب‌شده را روی همین رایانه ذخیره می‌کند. اگر غیرفعال است، دست‌کم یک فایل را تیک بزن، نام بنویس و تعارض‌های احتمالی را حل کن. نتیجه در «تاریخچه» دیده می‌شود.'],
  },
  {
    page: 'history', target: 'history-search', title: ['Find a saved version', 'پیدا کردن نسخهٔ ذخیره‌شده'],
    instruction: ['Type part of a version name in the search box at the top of History, then press Enter. For example, type “introduction” to find your README save.',
      'بخشی از نام نسخه را در کادر بالای «تاریخچه» بنویس و Enter بزن. مثلاً «معرفی» را جست‌وجو کن تا نسخه‌ای را که برای README ذخیره کردی پیدا کنی.'],
  },
  {
    page: 'history', target: 'saved-version', title: ['Read a version’s details', 'دیدن جزئیات یک نسخه'],
    instruction: ['Click a row in the history list. Its details open below the list. Choose View changes there to see which files were included.',
      'روی یکی از ردیف‌های تاریخچه بزن. جزئیاتش زیر فهرست باز می‌شود. آنجا «نمایش تغییرات» را بزن تا فایل‌های آن نسخه را ببینی.'],
    fallback: { target: 'history-search', text: ['A row appears after you save your first version. If you already saved one, clear the search above the list.', 'بعد از اولین ذخیره، یک ردیف ظاهر می‌شود. اگر قبلاً نسخه‌ای ذخیره کرده‌ای، جست‌وجوی بالای فهرست را پاک کن.'] },
  },
  {
    page: 'history', target: 'history-graph', title: ['See history as a graph', 'دیدن نمودار تاریخچه'],
    instruction: ['Click Graph next to List above the versions. Follow the connected points to see the order of versions and where work paths meet. Click List to return.',
      'بالای نسخه‌ها کنار «فهرست»، روی «نمودار» بزن. نقطه‌های متصل ترتیب نسخه‌ها و محل پیوستن مسیرهای کار را نشان می‌دهند. برای برگشت، «فهرست» را بزن.'],
  },
  {
    page: 'branches', target: 'create-branch', title: ['Make a separate work path', 'ساخت مسیر کار جدا'],
    instruction: ['Use the top button on Work paths. Enter a short name such as draft-home. If you select the option to switch immediately, the project moves to that new path once created.',
      'دکمهٔ بالای «مسیرهای کار» را بزن. نام کوتاهی مثل draft-home بنویس. اگر گزینهٔ رفتن فوری به مسیر تازه را انتخاب کنی، پس از ساخت روی همان مسیر قرار می‌گیری.'],
  },
  {
    page: 'branches', target: 'switch-branch', title: ['Switch work paths', 'تغییر مسیر کار'],
    instruction: ['Find the branch name in the list and click Switch in that row. Review the confirmation. Saving your changes first makes it easier to switch safely.',
      'نام شاخه را در فهرست پیدا کن و دکمهٔ «تغییر» همان ردیف را بزن. پیام تأیید را بخوان. بهتر است پیش از جابه‌جایی تغییرات فعلی را ذخیره کنی.'],
    fallback: { target: 'create-branch', text: ['Create another work path here. Switch appears next to the branch you are not currently on.', 'اینجا یک مسیر دیگر بساز. دکمهٔ «تغییر» کنار شاخه‌ای ظاهر می‌شود که الآن روی آن نیستی.'] },
  },
  {
    page: 'online', target: 'add-remote', title: ['Connect an online destination', 'اتصال مقصد آنلاین'],
    instruction: ['Click the top button on Online. Enter the repository URL and a short connection name, usually origin. After confirming, check that the destination address is the one you meant to use.',
      'دکمهٔ بالای صفحهٔ «آنلاین» را بزن. نشانی مخزن و یک نام اتصال کوتاه که معمولاً origin است وارد کن. بعد از تأیید، مطمئن شو نشانیِ مقصد همان است که می‌خواستی.'],
  },
  {
    page: 'online', target: 'fetch-remote', title: ['Check for online updates', 'بررسی به‌روزرسانی آنلاین'],
    instruction: ['Under the named connection, choose Check for updates. The counts above show how many versions your current work path is ahead or behind after fetching.',
      'زیر نام اتصال، «بررسی به‌روزرسانی» را بزن. بعد از دریافت اطلاعات، عددهای بالای صفحه نشان می‌دهند شاخهٔ فعلی چند نسخه جلوتر یا عقب‌تر است.'],
    fallback: { target: 'add-remote', text: ['Add your repository address here first. The update button appears inside that connection’s card.', 'اول نشانی مخزن را از اینجا اضافه کن. دکمهٔ بررسی به‌روزرسانی داخل کارت همان اتصال می‌آید.'] },
  },
  {
    page: 'online', target: 'pull-remote', title: ['Bring in online changes', 'دریافت تغییرات آنلاین'],
    instruction: ['Use Bring in changes in the destination card. Review the online work path in the form before confirming. This can update the files in your folder.',
      'در کارت مقصد، دکمهٔ «دریافت تغییرات» را بزن. قبل از تأیید، نام مسیر آنلاین را در فرم بررسی کن. این کار می‌تواند فایل‌های پوشه‌ات را به‌روز کند.'],
    fallback: { target: 'add-remote', text: ['Add a connection here. Bring in changes appears under its address.', 'اینجا یک اتصال اضافه کن. دکمهٔ «دریافت تغییرات» زیر نشانی آن ظاهر می‌شود.'] },
  },
  {
    page: 'online', target: 'preview-outgoing', title: ['Preview outgoing versions', 'پیش‌نمایش ارسال'],
    instruction: ['Click this button in the connection card before sharing. Read the list of saved versions that would be sent, and verify the branch and destination.',
      'قبل از اشتراک، این دکمه را در کارت اتصال بزن. فهرست نسخه‌هایی را که آمادهٔ ارسال هستند بخوان و شاخه و مقصد را بررسی کن.'],
    fallback: { target: 'add-remote', text: ['Connect a destination here and save a version on your current branch. The preview is available in the connection card.', 'از اینجا مقصد را وصل کن و روی شاخهٔ فعلی یک نسخه ذخیره کن. پیش‌نمایش در کارت اتصال قرار دارد.'] },
  },
  {
    page: 'online', target: 'push-remote', title: ['Send versions online', 'ارسال نسخه‌ها به گیت‌هاب'],
    instruction: ['In the correct destination card, click Send online. Read the branch name and URL in the confirmation before sending. The destination’s visibility controls who can see the files.',
      'در کارت مقصد درست، «ارسال آنلاین» را بزن. پیش از تأیید، نام شاخه و نشانی مقصد را بخوان. تنظیم دسترسی مخزن مشخص می‌کند چه کسی فایل‌ها را می‌بیند.'],
    fallback: { target: 'add-remote', text: ['Add a destination here. The send button appears next to Preview outgoing in the connection card.', 'از اینجا مقصدی اضافه کن. دکمهٔ ارسال در کارت اتصال، کنار «پیش‌نمایش ارسال» ظاهر می‌شود.'] },
  },
  {
    page: 'home', target: 'workspace-search', title: ['Search the workspace', 'جست‌وجو در فضای کار'],
    instruction: ['Click the search box in the top bar or press Ctrl+K. Search for a project or a page, then choose a result to open it.',
      'روی کادر جست‌وجوی نوار بالا بزن یا Ctrl+K را فشار بده. نام یک پروژه یا صفحه را وارد کن و روی نتیجه بزن تا باز شود.'],
  },
  {
    page: 'home', target: 'workspace-mode', title: ['Choose a workspace mode', 'انتخاب حالت فضای کار'],
    instruction: ['Use this button in the top bar to toggle Beginner and Advanced. Advanced adds Activity and Tools to the side menu and reveals extra actions in work pages.',
      'این دکمه در نوار بالا، حالت مقدماتی و پیشرفته را عوض می‌کند. حالت پیشرفته «فعالیت» و «ابزارها» را به منوی کناری اضافه می‌کند و گزینه‌های بیشتری در صفحه‌های کار نشان می‌دهد.'],
  },
  {
    page: 'activity', target: 'activity-log', title: ['Review activity', 'دیدن فعالیت‌های اخیر'],
    instruction: ['Each row shows an operation, project, time, and result. After a Git operation, look at the newest row to see whether it succeeded.',
      'هر ردیف نام عملیات، پروژه، زمان و نتیجه را دارد. بعد از انجام یک کار گیت، تازه‌ترین ردیف را ببین تا بفهمی عملیات موفق بوده یا نه.'],
  },
  {
    page: 'tools', target: 'command-catalog', title: ['Find a Git tool', 'پیدا کردن ابزار گیت'],
    instruction: ['Use Command catalog at the top of Tools to search Git commands and read their documentation. Guided tools opens ready-to-use forms for your current project.',
      '«فهرست فرمان‌ها» بالای صفحهٔ ابزارها، جست‌وجوی فرمان‌های گیت و باز کردن مستنداتشان را ممکن می‌کند. «ابزارهای راهنمایی‌شده» فرم آماده برای پروژهٔ فعلی دارد.'],
  },
  {
    page: 'settings', target: 'appearance-settings', title: ['Make DeKo Git comfortable to use', 'تنظیم ظاهر برنامه'],
    instruction: ['Use this Theme menu to choose Light or Dark. Below it, the same section has language, text size, contrast, and reduced motion. The language button in the top bar is a shortcut.',
      'از این فهرست «پوسته» ظاهر روشن یا تیره را انتخاب کن. کمی پایین‌تر، زبان، اندازهٔ نوشته، کنتراست و کاهش حرکت را هم می‌توانی تنظیم کنی.'],
  },
  {
    page: 'help', target: 'guide-search', title: ['Find more help with Deku', 'پیدا کردن درس با دِکو'],
    instruction: ['Type what you want to learn in the search box in Guide, such as “GitHub” or “conflict”. Each result has an example, the exact place to look, and what to try if you get stuck. You can restart this tour here any time.',
      'موضوعی مثل «گیت‌هاب» یا «تعارض» را در کادر جست‌وجوی راهنما بنویس. هر درس مثال، محل دقیق دکمه و راه رفع مشکل دارد. هر وقت خواستی می‌توانی همین تور را از صفحهٔ راهنما دوباره شروع کنی.'],
  },
];
