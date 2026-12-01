export type Words = readonly [english: string, persian: string];
export type Destination = 'folder' | 'clone' | 'changes' | 'history' | 'branches' | 'github' | 'online' | 'tools' | 'activity' | 'settings';
export type Lesson = {
  id: string;
  title: Words;
  summary: Words;
  steps: readonly Words[];
  destination?: Destination;
  advanced?: boolean;
};
type TourStop = Lesson & {
  art: 'welcome' | 'folder' | 'changes' | 'save' | 'paths' | 'online';
  example: readonly Words[];
};

export const tour: readonly TourStop[] = [
  {
    id: 'welcome', art: 'welcome',
    title: ['Hi, I’m Deku!', 'سلام، من دِکو هستم!'],
    summary: ['I’ll show you how to save versions of your work, find them again, and share your project when you’re ready.', 'بهت نشان می‌دهم چطور نسخه‌های کارت را ذخیره کنی، دوباره پیدایشان کنی و هر وقت آماده بودی، پروژه‌ات را به اشتراک بگذاری.'],
    steps: [
      ['A project can be an ordinary folder with writing, pictures, or code.', 'پروژه می‌تواند یک پوشهٔ معمولی با نوشته، عکس یا کد باشد.'],
      ['You can open and save projects on your computer without a GitHub account.', 'برای باز کردن و ذخیرهٔ پروژه روی رایانه‌ات حساب گیت‌هاب لازم نیست.'],
    ],
    example: [['A folder on your computer', 'یک پوشه روی رایانه‌ات'], ['A version you can find later', 'نسخه‌ای که بعداً پیدایش می‌کنی']],
  },
  {
    id: 'open', art: 'folder', destination: 'folder',
    title: ['Choose a project folder', 'پوشهٔ پروژه را انتخاب کن'],
    summary: ['Pick the folder that already holds your work. You can start with an empty folder too.', 'پوشه‌ای را انتخاب کن که کارهایت داخلش است. با یک پوشهٔ خالی هم می‌توانی شروع کنی.'],
    steps: [
      ['On Home, click Choose a folder.', 'در خانه روی «انتخاب پوشه» بزن.'],
      ['Pick the folder. If it’s new to Git, click Create project when DeKo asks.', 'پوشه‌ات را انتخاب کن. اگر تازه است، وقتی دکو پیشنهاد داد «ساخت پروژه» را بزن.'],
      ['If DeKo asks whether you know the folder, confirm only for a folder you trust.', 'اگر دکو پرسید پوشه را می‌شناسی، فقط برای پوشه‌ای که به آن اعتماد داری تأیید کن.'],
    ],
    example: [['Choose a folder', 'انتخاب پوشه'], ['Create project', 'ساخت پروژه']],
  },
  {
    id: 'changes', art: 'changes', destination: 'changes',
    title: ['See what changed', 'ببین چه چیزهایی عوض شده'],
    summary: ['After you add or edit files, DeKo shows you the differences.', 'بعد از اضافه یا ویرایش کردن فایل‌ها، دکو تفاوت‌ها را نشان می‌دهد.'],
    steps: [
      ['Open Changes. If you just edited a file outside DeKo, click Refresh.', '«تغییرات» را باز کن. اگر همین الآن بیرون از دکو فایلی را ویرایش کردی، «تازه‌سازی» را بزن.'],
      ['Click a file name to see the difference. Tick the box beside each file you want in the next version.', 'روی نام فایل بزن تا تفاوت را ببینی. کنار هر فایلی که می‌خواهی در نسخهٔ بعدی باشد تیک بزن.'],
    ],
    example: [['Changes', 'تغییرات'], ['Refresh', 'تازه‌سازی'], ['Choose file', 'انتخاب فایل']],
  },
  {
    id: 'save', art: 'save', destination: 'changes',
    title: ['Save your first version', 'اولین نسخه‌ات را ذخیره کن'],
    summary: ['A version is a named record of the changes you chose. It stays on this computer until you share it.', 'نسخه، ثبت نام‌دار تغییراتی است که انتخاب کردی. تا وقتی آن را نفرستی، روی همین رایانه می‌ماند.'],
    steps: [
      ['Under Name this version, write a short note like “Finished my first draft.”', 'در «نام این نسخه» جملهٔ کوتاهی بنویس، مثلاً «پیش‌نویس اول را تمام کردم».'],
      ['Click Save version and check the list before confirming.', '«ذخیرهٔ نسخه» را بزن و قبل از تأیید فهرست فایل‌ها را نگاه کن.'],
      ['If asked, enter the author name and email you want on new versions. Then save again.', 'اگر برنامه پرسید، نام و ایمیلی را که می‌خواهی کنار نسخه‌ها ثبت شود وارد کن و دوباره نسخه را ذخیره کن.'],
    ],
    example: [['Name this version', 'نام این نسخه'], ['Save version', 'ذخیرهٔ نسخه']],
  },
  {
    id: 'history', art: 'save', destination: 'history',
    title: ['Find something you saved', 'نسخه‌ای را که ذخیره کردی پیدا کن'],
    summary: ['History lists the versions saved in your project.', 'تاریخچه، فهرست نسخه‌هایی است که در پروژه ذخیره شده‌اند.'],
    steps: [
      ['Open History and choose a version by its name or date.', '«تاریخچه» را باز کن و نسخه را از روی نام یا تاریخش انتخاب کن.'],
      ['Click View changes to see what was saved.', '«نمایش تغییرات» را بزن تا ببینی چه چیزهایی ذخیره شده‌اند.'],
      ['Undo saved version creates another version that reverses the selected change.', '«بازگردانی نسخهٔ ذخیره‌شده» نسخهٔ دیگری می‌سازد که اثر تغییر انتخابی را برمی‌گرداند.'],
    ],
    example: [['History', 'تاریخچه'], ['View changes', 'نمایش تغییرات']],
  },
  {
    id: 'branches', art: 'paths', destination: 'branches',
    title: ['Try an idea on a separate path', 'ایده‌ات را در یک مسیر جدا امتحان کن'],
    summary: ['A work path is a branch. It gives an experiment its own place in your project’s history.', 'مسیر کار همان شاخه است. وقتی ایده‌ای را امتحان می‌کنی، می‌توانی نسخه‌هایش را در مسیر جدا نگه داری.'],
    steps: [
      ['Save your current work first.', 'اول کار فعلی‌ات را ذخیره کن.'],
      ['Open Work paths, choose Create work path, and give it a short name.', '«مسیرهای کار» را باز کن، «ساخت مسیر کار» را بزن و نام کوتاهی انتخاب کن.'],
      ['Keep Switch to the new work path selected. You can return from the same list.', 'تیک «تغییر به مسیر کار جدید» را بگذار. از همین فهرست می‌توانی به مسیر قبلی برگردی.'],
    ],
    example: [['Work paths', 'مسیرهای کار'], ['Create work path', 'ساخت مسیر کار']],
  },
  {
    id: 'github', art: 'online', destination: 'github',
    title: ['Connect to GitHub when you want', 'هر وقت خواستی به گیت‌هاب وصل شو'],
    summary: ['GitHub is a website where you can keep an online copy or work with other people.', 'گیت‌هاب سایتی است که می‌توانی یک نسخهٔ آنلاین از پروژه نگه داری یا با دیگران روی آن کار کنی.'],
    steps: [
      ['Click Sign in to GitHub, then Continue with GitHub.', '«ورود به گیت‌هاب» و بعد «ادامه با گیت‌هاب» را بزن.'],
      ['Click Copy code and open GitHub. Paste the code on GitHub and approve access in your browser.', '«کپی کد و باز کردن گیت‌هاب» را بزن. کد را در سایت گیت‌هاب وارد کن و در مرورگر دسترسی را تأیید کن.'],
      ['Return to DeKo. The connected account appears automatically.', 'به دکو برگرد. حساب وصل‌شده خودکار نمایش داده می‌شود.'],
    ],
    example: [['Sign in to GitHub', 'ورود به گیت‌هاب'], ['Copy code and open GitHub', 'کپی کد و باز کردن گیت‌هاب']],
  },
  {
    id: 'share', art: 'online', destination: 'online',
    title: ['Send a saved version online', 'نسخهٔ ذخیره‌شده را آنلاین بفرست'],
    summary: ['You choose when and where to send your work. Check who can see the online copy before sharing.', 'خودت انتخاب می‌کنی چه وقت و به کجا کارت را بفرستی. پیش از ارسال، ببین چه کسانی به نسخهٔ آنلاین دسترسی دارند.'],
    steps: [
      ['In Online copies, use Add online copy and paste the repository’s HTTPS address. Create a private repository in the GitHub section first if you need one.', 'در «نسخه‌های آنلاین» «افزودن نسخهٔ آنلاین» را بزن و نشانی HTTPS مخزن را وارد کن. اگر مخزن نداری، اول از بخش گیت‌هاب یک مخزن خصوصی بساز.'],
      ['Use Preview outgoing to check what will be sent.', 'با «پیش‌نمایش ارسال» ببین چه نسخه‌هایی فرستاده می‌شوند.'],
      ['Click Send online when the project and destination look right.', 'وقتی از پروژه و مقصد مطمئن شدی، «ارسال آنلاین» را بزن.'],
    ],
    example: [['Online copies', 'نسخه‌های آنلاین'], ['Preview outgoing', 'پیش‌نمایش ارسال'], ['Send online', 'ارسال آنلاین']],
  },
];

export const extraLessons: readonly Lesson[] = [
  { id:'clone', destination:'clone', title:['Download an existing project', 'دریافت پروژهٔ موجود'],
    summary:['Keep a local copy of an online project and its history.', 'یک نسخهٔ محلی از پروژهٔ آنلاین و تاریخچه‌اش داشته باش.'], steps:[
    ['In Home, pick Clone project. Paste the HTTPS or SSH address, or sign in and pick a GitHub project.', 'در خانه «دریافت پروژه» را بزن. نشانی HTTPS یا SSH را بنویس یا وارد شو و پروژه‌ای از گیت‌هاب انتخاب کن.'],
    ['Choose where to place the copy and give the new folder a name. Use open tabs to switch projects and the pin in Recent projects to keep favorites.', 'جای نسخه را انتخاب کن و برای پوشهٔ تازه نام بگذار. با زبانه‌ها بین پروژه‌ها برو و با سنجاق در «پروژه‌های اخیر» پروژه‌های دلخواهت را نگه دار.'],
  ]},
  { id:'review', destination:'changes', title:['Read changes and select just part of a file', 'خواندن تغییرات و انتخاب بخشی از فایل'],
    summary:['See old and new text side by side, or save just a section.', 'متن قبلی و جدید را کنار هم ببین یا فقط یک بخش را ذخیره کن.'], steps:[
    ['Click a file in Changes. Use Unified or Side by side. For supported pictures, DeKo shows an image preview.', 'در «تغییرات» روی فایل بزن. «یکپارچه» یا «کنار هم» را انتخاب کن. دکو از عکس‌های پشتیبانی‌شده پیش‌نمایش نشان می‌دهد.'],
    ['Use Choose section to add just one block. Use Show chosen changes to check what will be saved. In Advanced mode, File history and Line history trace earlier edits.', 'با «انتخاب بخش» فقط یک قسمت را اضافه کن و با «نمایش تغییرات انتخاب‌شده» قبل از ذخیره آن را ببین. در حالت پیشرفته، «تاریخچهٔ فایل» و «تاریخچهٔ خط» ویرایش‌های قدیمی را پیدا می‌کنند.'],
  ]},
  { id:'restore', destination:'changes', title:['Recover a file or an earlier version', 'بازیابی فایل یا نسخهٔ قبلی'],
    summary:['Preview the change before choosing how to undo it.', 'پیش از انتخاب روش بازگردانی، پیش‌نمایش تغییر را ببین.'], steps:[
    ['In Changes, Restore file replaces working edits and saves a backup on this computer.', 'در «تغییرات» «بازیابی فایل» ویرایش‌های فعلی را جایگزین می‌کند و روی همین رایانه پشتیبان می‌گذارد.'],
    ['For a saved version, use History and Undo saved version. Advanced Reset can move a branch or replace files. Read the preview and back up unsaved work first.', 'برای نسخهٔ ذخیره‌شده، در «تاریخچه» «بازگردانی نسخهٔ ذخیره‌شده» را بزن. بازنشانی پیشرفته می‌تواند شاخه را جابه‌جا یا فایل‌ها را جایگزین کند. اول پیش‌نمایش را بخوان و از کار ذخیره‌نشده پشتیبان بگیر.'],
  ]},
  { id:'compare', destination:'history', advanced:true, title:['Search, compare, and read the history graph', 'جست‌وجو، مقایسه و خواندن نمودار تاریخچه'],
    summary:['Find versions by their messages and follow how they connect.', 'نسخه‌ها را از روی پیامشان پیدا کن و ارتباطشان را ببین.'], steps:[
    ['Search by message in History. Open Graph and click a version to see its details.', 'در «تاریخچه» پیام نسخه را جست‌وجو کن. «نمودار» را باز کن و روی نسخه بزن تا جزئیاتش را ببینی.'],
    ['Use Compare for two versions or paths. Use Ctrl+K to find pages, actions, or recent projects.', 'برای بررسی دو نسخه یا مسیر «مقایسه» را بزن. با Ctrl+K صفحه‌ها، عملیات یا پروژه‌های اخیر را پیدا کن.'],
  ]},
  { id:'sync', destination:'online', title:['Get and send team updates', 'دریافت و ارسال تغییرات تیم'],
    summary:['Checking online updates and applying them are two different steps.', 'بررسی به‌روزرسانی آنلاین و اعمال آن دو قدم جدا هستند.'], steps:[
    ['Use Check for updates to see what is available. Use Bring in changes to apply it.', 'با «بررسی به‌روزرسانی» ببین چه نسخه‌هایی آماده هستند و با «دریافت تغییرات» آن‌ها را اعمال کن.'],
    ['Use Synchronize with upstream when a tracking path is set. Check Preview outgoing before sending.', 'وقتی مسیر ردیابی تنظیم شده، «همگام‌سازی با مسیر بالادست» را بزن. پیش از فرستادن، «پیش‌نمایش ارسال» را بررسی کن.'],
  ]},
  { id:'pull-requests', destination:'online', title:['Create a GitHub repository or pull request', 'ساخت مخزن گیت‌هاب یا درخواست ادغام'],
    summary:['Keep an online copy or ask someone to review a work path.', 'نسخهٔ آنلاین بساز یا از کسی بخواه مسیر کارت را بازبینی کند.'], steps:[
    ['In Online copies, use Create hosted repository. Review who can see it. Then add the new HTTPS address under Add online copy.', 'در «نسخه‌های آنلاین» «ساخت مخزن میزبانی‌شده» را بزن و سطح دسترسی را بررسی کن. بعد نشانی HTTPS آن را با «افزودن نسخهٔ آنلاین» وارد کن.'],
    ['Send your branch online first. Then use Open pull request and fill in the project and both work paths. View pull requests and View releases show existing items.', 'اول مسیر کارت را آنلاین بفرست. بعد «ساخت درخواست ادغام» را بزن و پروژه و هر دو مسیر کار را وارد کن. «نمایش درخواست‌های ادغام» و «نمایش انتشارها» موارد قبلی را نشان می‌دهند.'],
  ]},
  { id:'merge', destination:'branches', advanced:true, title:['Combine paths and resolve conflicts', 'ترکیب مسیرها و حل تعارض'],
    summary:['Git asks you to choose a result when edits overlap.', 'وقتی ویرایش‌ها روی هم افتاده‌اند، گیت از تو می‌خواهد نتیجه را انتخاب کنی.'], steps:[
    ['Switch to the destination path first. Use Options on the other path and choose Combine.', 'اول به مسیر مقصد برو. کنار مسیر دیگر «گزینه‌ها» و بعد «ترکیب» را بزن.'],
    ['In Changes, compare Base, Current, and Incoming. Use a side or edit and save the resolved text. When all files are resolved, click Continue.', 'در «تغییرات» متن «پایه»، «فعلی» و «ورودی» را مقایسه کن. یکی را انتخاب کن یا متن نهایی را بنویس و ذخیره کن. وقتی همهٔ فایل‌ها آماده شدند، «ادامه» را بزن.'],
  ]},
  { id:'advanced-branches', destination:'branches', advanced:true, title:['Manage paths and copy saved work', 'مدیریت مسیرها و کپی کار ذخیره‌شده'],
    summary:['Use branch or version options when you need more than switching.', 'وقتی کاری بیشتر از جابه‌جایی لازم داری، از گزینه‌های مسیر یا نسخه استفاده کن.'], steps:[
    ['Use Track beside an online path. Options shows Rename, Set upstream, and Delete locally.', 'کنار مسیر آنلاین «ردیابی» را بزن. در «گزینه‌ها» «تغییر نام»، «تنظیم بالادست» و «حذف محلی» را پیدا می‌کنی.'],
    ['Rebase rewrites versions from a different starting point. Read the preview. Copy changes in History applies one chosen version to the current path.', '«تغییر پایه» نسخه‌ها را از نقطهٔ شروع دیگری بازنویسی می‌کند. پیش‌نمایش را بخوان. «کپی تغییرات» در تاریخچه یک نسخهٔ انتخابی را روی مسیر فعلی اعمال می‌کند.'],
  ]},
  { id:'stash', destination:'tools', advanced:true, title:['Set unfinished work aside', 'کنار گذاشتن کار ناتمام'],
    summary:['A stash keeps changes temporarily while you do something else.', 'تغییرات موقت یا Stash کارهایت را نگه می‌دارد تا به کار دیگری برسی.'], steps:[
    ['Under Git tools choose Set unfinished work aside. Decide whether to include new files.', 'در «ابزارهای گیت» «کنار گذاشتن کار ناتمام» را بزن و مشخص کن فایل‌های جدید هم همراهش باشند یا نه.'],
    ['Use List stashes to find an entry number. Bring it back, start a path from it, or delete it after checking.', 'در «فهرست کارهای موقت» شمارهٔ مورد را پیدا کن. می‌توانی آن را برگردانی، از آن مسیر بسازی یا بعد از بررسی حذفش کنی.'],
  ]},
  { id:'tags', destination:'tools', advanced:true, title:['Tag versions and verify signatures', 'برچسب نسخه‌ها و بررسی امضاها'],
    summary:['A tag gives a stable name to an important version.', 'برچسب به یک نسخهٔ مهم نام ثابتی می‌دهد.'], steps:[
    ['In Git tools, choose Create tag, name it, and choose its version. Use List tags to review.', 'در «ابزارهای گیت» «ساخت برچسب» را بزن، نام بگذار و نسخه را انتخاب کن. در «فهرست برچسب‌ها» نتیجه را ببین.'],
    ['Choose Send tag online to share it, or Verify a tag signature to check it. History can verify a signed version.', 'برای اشتراک «ارسال برچسب به آنلاین» و برای اطمینان از امضا «بررسی امضای برچسب» را بزن. در تاریخچه هم می‌توانی امضای یک نسخه را بررسی کنی.'],
  ]},
  { id:'file-rules', destination:'tools', advanced:true, title:['Ignore files and manage files tracked by Git', 'نادیده گرفتن و مدیریت فایل‌هایی که گیت دنبال می‌کند'],
    summary:['Check why a file is hidden, set project rules, or move files.', 'ببین چرا فایلی در فهرست نیست، قواعد پروژه را تنظیم کن یا فایل‌ها را جابه‌جا کن.'], steps:[
    ['Explain an ignored file finds the rule. Write ignore rules or Write attributes changes project rules.', '«توضیح فایل نادیده‌گرفته‌شده» قاعده را پیدا می‌کند. با «نوشتن قواعد نادیده‌گیری» یا «نوشتن ویژگی‌ها» قواعد پروژه را عوض کن.'],
    ['Use Move a tracked file to rename or move it. Check whether a removed file should stay on disk. Use Show Git LFS files for projects with large files.', 'با «جابجایی فایل ردیابی‌شده» فایل را جابه‌جا یا تغییر نام بده. هنگام حذف، مشخص کن فایل روی دیسک بماند یا نه. برای فایل‌های بزرگ از «نمایش فایل‌های Git LFS» استفاده کن.'],
  ]},
  { id:'worktrees', destination:'tools', advanced:true, title:['Worktrees, submodules, and sparse folders', 'درخت کاری، زیرماژول و پوشه‌های انتخابی'],
    summary:['Use parts of large projects or open more than one working folder.', 'بخشی از پروژهٔ بزرگ را باز کن یا چند پوشهٔ کاری جدا داشته باش.'], steps:[
    ['List worktrees, then add a separate folder for a branch. You can move, lock or remove it after reviewing.', '«فهرست درخت‌های کاری» را باز کن و برای شاخه پوشهٔ جدا بساز. پس از بررسی می‌توانی آن را جابه‌جا، قفل یا حذف کنی.'],
    ['List submodules before updating or syncing their addresses. Use sparse worktree to choose folders and full worktree when you need all the files.', 'پیش از به‌روزرسانی زیرماژول‌ها یا همگام‌سازی نشانی‌شان، فهرست آن‌ها را ببین. با درخت کاری کم‌حجم پوشه‌ها را انتخاب کن و برای همهٔ فایل‌ها به درخت کاری کامل برگرد.'],
  ]},
  { id:'patches', destination:'tools', advanced:true, title:['Export or apply a patch, archive, or bundle', 'خروجی یا اعمال وصله، فایل فشرده و بستهٔ گیت'],
    summary:['Choose whether you need changes, files, or history.', 'مشخص کن به تغییرات، فایل‌ها یا تاریخچه نیاز داری.'], steps:[
    ['Export a commit patch for just the changes. Use Check whether a patch applies before applying a patch.', 'برای خروجی گرفتن از تغییرات یک نسخه، وصلهٔ آن را خروجی بگیر. قبل از اعمال وصله، بررسی کن که قابل اعمال باشد.'],
    ['Export a folder snapshot for files from one version or a Git bundle for history. Verify a Git bundle before relying on it.', 'برای فایل‌های یک نسخه از «خروجی تصویر پوشه» و برای تاریخچه از «خروجی بستهٔ گیت» استفاده کن. پیش از استفاده از بسته، آن را بررسی کن.'],
  ]},
  { id:'diagnose', destination:'tools', advanced:true, title:['Find when a problem began', 'پیدا کردن زمان شروع مشکل'],
    summary:['Get help narrowing down the first version that shows a problem.', 'نسخه‌ای را پیدا کن که مشکل برای نخستین بار در آن دیده می‌شود.'], steps:[
    ['Save your work. Use Find when behavior changed. Enter one good version and one with the problem.', 'کارت را ذخیره کن. «یافتن زمان تغییر رفتار» را بزن و یک نسخهٔ سالم و یک نسخهٔ مشکل‌دار معرفی کن.'],
    ['Review and mark each version good, bad, or skipped. Finish bisection when done.', 'هر نسخه را ببین و آن را سالم، مشکل‌دار یا ردشده علامت بزن. وقتی کار تمام شد، جست‌وجوی دودویی را پایان بده.'],
  ]},
  { id:'maintenance', destination:'tools', advanced:true, title:['Check a repository and look up commands', 'بررسی مخزن و پیدا کردن فرمان‌ها'],
    summary:['Review settings, integrity, storage size, and recent branch moves.', 'تنظیمات، یکپارچگی، اندازه و جابه‌جایی‌های اخیر شاخه را ببین.'], steps:[
    ['Use Show repository size or Check repository integrity. View common configuration before changing local settings.', '«نمایش اندازهٔ مخزن» یا «بررسی یکپارچگی مخزن» را بزن. قبل از تغییر تنظیمات محلی، «نمایش پیکربندی‌های رایج» را باز کن.'],
    ['Review recent reference changes for an earlier branch position. Open Command catalog for supported commands and official documentation.', 'برای پیدا کردن وضعیت قبلی شاخه، تغییرات اخیر مراجع را مرور کن. در «فهرست فرمان‌ها» فرمان و مستندات رسمی آن را پیدا کن.'],
  ]},
  { id:'snapshots', destination:'changes', advanced:true, title:['Automate snapshots or open another editor', 'نسخه‌های خودکار یا باز کردن ویرایشگر دیگر'],
    summary:['Find project-specific actions in the project panel.', 'کارهای مربوط به پوشهٔ پروژه را در پنل پروژه پیدا کن.'], steps:[
    ['Open the project panel from the button at the end of the header. Use Open in another tool for the file manager or an installed editor.', 'از دکمهٔ آخر نوار بالا پنل پروژه را باز کن. از «باز کردن با ابزار دیگر» مدیر فایل یا ویرایشگر نصب‌شده را انتخاب کن.'],
    ['Choose Automatic snapshots. Review which tracked files are covered before enabling the schedule.', '«نسخه‌های خودکار» را بزن. پیش از فعال کردن زمان‌بندی، فایل‌های پوشش داده‌شده را بررسی کن.'],
  ]},
  { id:'activity', destination:'activity', advanced:true, title:['See what just happened', 'ببین همین الآن چه شد'],
    summary:['Activity shows recent local actions and their results.', '«فعالیت‌ها» کارهای اخیر روی دستگاه و نتیجه‌شان را نشان می‌دهد.'], steps:[
    ['Open Activity and check the project, time and result.', '«فعالیت‌ها» را باز کن و پروژه، زمان و نتیجه را ببین.'],
    ['If a task failed, refresh the project and review the error before retrying.', 'اگر کاری ناموفق بود، پروژه را تازه کن و قبل از تلاش دوباره پیام خطا را بخوان.'],
  ]},
  { id:'settings', destination:'settings', title:['Make DeKo easier to read and use', 'دکو را خواناتر و ساده‌تر کن'],
    summary:['Change language, appearance, account, or workspace mode.', 'زبان، ظاهر، حساب یا حالت فضای کار را تغییر بده.'], steps:[
    ['Choose فارسی or English from the header. In Settings, change the theme, text size, contrast, or motion.', 'در نوار بالا «فارسی» یا English را انتخاب کن. در تنظیمات پوسته، اندازهٔ متن، کنتراست یا حرکت را عوض کن.'],
    ['Use Beginner for daily work, or Advanced for more tools. In Accounts you can switch or disconnect GitHub. Use Check for updates when an update service is configured.', 'برای کار روزمره از حالت مقدماتی و برای ابزارهای بیشتر از حالت پیشرفته استفاده کن. در حساب‌ها می‌توانی حساب گیت‌هاب را عوض یا اتصالش را قطع کنی. اگر سرویس به‌روزرسانی تنظیم شده، «بررسی به‌روزرسانی» را بزن.'],
  ]},
];
