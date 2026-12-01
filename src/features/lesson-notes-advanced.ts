import type { LessonNotes } from './lesson-notes-start';

export const advancedNotes: Readonly<Record<string, LessonNotes>> = {
  sync: {
    where: ['In Online copies, use the controls on the card for the correct destination.', 'در «نسخه‌های آنلاین»، دکمه‌های روی کارت مقصد درست را به کار ببر.'],
    example: ['If a teammate added a version on main, click Check for updates first. If you are behind, review Bring in changes. Use Preview outgoing before sending your own work.', 'اگر هم‌تیمی نسخه‌ای روی main اضافه کرده، اول «بررسی به‌روزرسانی» را بزن. اگر عقب‌تری، «دریافت تغییرات» را بررسی کن. پیش از فرستادن کار خودت «پیش‌نمایش ارسال» را ببین.'],
    result: ['Check for updates refreshes the information about the online path. Bringing in changes can update your working files. Sending updates an online copy.', '«بررسی به‌روزرسانی» اطلاعات مسیر آنلاین را تازه می‌کند. دریافت تغییرات می‌تواند فایل‌های کاری را عوض کند. ارسال، نسخهٔ آنلاین را به‌روز می‌کند.'],
    fix: ['If the histories have diverged or your edits would be overwritten, save local work and compare the paths. Bring them together deliberately before sending.', 'اگر تاریخچه‌ها جدا شده‌اند یا ویرایش‌های تو بازنویسی می‌شوند، کار محلی را ذخیره و مسیرها را مقایسه کن. پیش از ارسال، آن‌ها را با بررسی ترکیب کن.'],
  },
  'pull-requests': {
    where: ['At the bottom of Online copies, open the GitHub section for Create hosted repository, Open pull request, and the lists of requests and releases.', 'در پایین «نسخه‌های آنلاین»، بخش «گیت‌هاب» گزینه‌های ساخت مخزن میزبانی‌شده، ساخت درخواست ادغام و فهرست درخواست‌ها و انتشارها را دارد.'],
    example: ['Upload new-introduction first. In Open pull request, enter OWNER/PROJECT, new-introduction as the source, main as the target, and a title explaining what changed.', 'اول new-introduction را آنلاین بفرست. در «ساخت درخواست ادغام»، مالک/پروژه، new-introduction را به‌عنوان مبدأ و main را به‌عنوان مقصد وارد کن و عنوانی بنویس که تغییر را توضیح دهد.'],
    result: ['GitHub adds a hosted repository or a review request after you confirm. A review request leaves its target path available for review until it is merged on GitHub.', 'پس از تأیید، گیت‌هاب مخزن میزبانی‌شده یا درخواست بازبینی می‌سازد. درخواست، تغییر را برای بررسی آماده می‌کند تا وقتی که در گیت‌هاب ادغام شود.'],
    fix: ['If the source branch is missing, check that you sent it to the right repository. If access is denied, check the connected account and the destination’s permissions.', 'اگر شاخهٔ مبدأ پیدا نشد، بررسی کن آن را به مخزن درست فرستاده باشی. اگر دسترسی رد شد، حساب متصل و مجوزهای مقصد را بررسی کن.'],
  },
  merge: {
    where: ['Advanced → Work paths → the source path’s Options → Combine. Resolve flagged files from Changes.', 'حالت پیشرفته ← مسیرهای کار ← «گزینه‌ها» کنار مسیر مبدأ ← «ترکیب». فایل‌های علامت‌خورده را در «تغییرات» حل کن.'],
    example: ['Switch to main and combine new-introduction into it. If the title was edited on both paths, compare Current (main), Incoming, and their common Base. Keep the text that should be in the combined version.', 'به main برو و new-introduction را با آن ترکیب کن. اگر در هر دو مسیر عنوان عوض شده، متن «فعلی» (main)، «ورودی» و «پایه» مشترک را مقایسه کن. متنی را نگه دار که باید در نسخهٔ ترکیبی باشد.'],
    result: ['After you finish all flagged files and select Continue, Changes updates and the combined path can be reviewed in History. Abort is available for some in-progress operations.', 'بعد از رسیدگی به همهٔ فایل‌های علامت‌خورده و زدن «ادامه»، وضعیت «تغییرات» تازه می‌شود و می‌توانی مسیر ترکیبی را در «تاریخچه» ببینی. برای بعضی عملیات نیمه‌تمام «لغو» هم وجود دارد.'],
    fix: ['If Continue is disabled, check for files still in conflict and save each resolved edit. If you are unsure which side to keep, read both previews before applying either.', 'اگر «ادامه» غیرفعال است، دنبال فایل‌های هنوز در تعارض بگرد و نتیجهٔ حل هرکدام را ذخیره کن. اگر نمی‌دانی چه متنی بماند، قبل از اعمال هر طرف، هر دو پیش‌نمایش را بخوان.'],
  },
  'advanced-branches': {
    where: ['Advanced → Work paths → Options beside a path. For Copy changes, select one version in History.', 'حالت پیشرفته ← مسیرهای کار ← «گزینه‌ها» کنار مسیر. برای «کپی تغییرات»، در تاریخچه یک نسخه را انتخاب کن.'],
    example: ['If you only want one spelling fix from another work path, first switch to the destination, then choose that saved version in History and use Copy changes.', 'اگر فقط یک اصلاح املایی از مسیر دیگری لازم داری، اول به مسیر مقصد برو. بعد نسخهٔ مربوط را در تاریخچه انتخاب کن و «کپی تغییرات» را بزن.'],
    result: ['Rename changes a path name. Track links a local path to an online path. Rebase rewrites saved versions on the current path. Copy changes applies one chosen version’s edits.', '«تغییر نام» نام مسیر را عوض می‌کند. «ردیابی» مسیر محلی را به مسیر آنلاین وصل می‌کند. «تغییر پایه» نسخه‌های مسیر فعلی را بازنویسی می‌کند. «کپی تغییرات» ویرایش‌های یک نسخهٔ انتخابی را اعمال می‌کند.'],
    fix: ['Confirm the current path and target before applying a change. For a shared path, coordinate before rebasing or deleting. Save or set aside unfinished edits first.', 'پیش از تأیید، مسیر فعلی و مقصد را بررسی کن. پیش از تغییر پایه یا حذف مسیر مشترک، هماهنگ کن. اول ویرایش‌های نیمه‌تمام را ذخیره کن یا کنار بگذار.'],
  },
  stash: {
    where: ['Advanced → Git tools → Set work aside.', 'حالت پیشرفته ← ابزارهای گیت ← «کنار گذاشتن کار».'],
    example: ['Name the temporary entry “Unfinished introduction.” Use List stashes to find it, then bring the matching entry back when you return.', 'برای مورد موقت نام «مقدمهٔ نیمه‌تمام» را انتخاب کن. با «فهرست کارهای موقت» آن را پیدا کن و وقتی برگشتی، همین مورد را برگردان.'],
    result: ['DeKo shows the saved temporary entry. Bringing it back applies its edits to the current working folder.', 'دکو مورد موقت را نشان می‌دهد. برگرداندن آن، ویرایش‌هایش را روی پوشهٔ کاری فعلی اعمال می‌کند.'],
    fix: ['Read the entry number before using or deleting it. If bringing edits back causes a conflict, check Changes. A temporary entry stays on this computer.', 'پیش از استفاده یا حذف، شمارهٔ مورد را بخوان. اگر بازگرداندن ویرایش‌ها تعارض ساخت، «تغییرات» را بررسی کن. مورد موقت روی همین رایانه می‌ماند.'],
  },
  tags: {
    where: ['Advanced → Git tools → Tags and recovery. For a version’s signature, select the version in History.', 'حالت پیشرفته ← ابزارهای گیت ← «برچسب و بازیابی». برای امضای یک نسخه، آن نسخه را در تاریخچه انتخاب کن.'],
    example: ['Create a tag called v1.0 for the version you want to call the first release. Use List tags to verify the name and target before sharing it.', 'برای نسخه‌ای که می‌خواهی اولین انتشار باشد، برچسب v1.0 بساز. پیش از ارسال، نام و مقصد را در «فهرست برچسب‌ها» بررسی کن.'],
    result: ['A tag names one saved version and becomes visible online only after you send it there. A valid signature can be verified when the signing setup is available.', 'برچسب به یک نسخهٔ ذخیره‌شده نام می‌دهد و بعد از ارسال، آنلاین دیده می‌شود. اگر تنظیمات امضا در دسترس باشد، می‌توان امضای معتبر را بررسی کرد.'],
    fix: ['If a tag already exists, choose another name or review the existing tag. If verification is unavailable, check whether it was signed and whether the required key is installed.', 'اگر برچسب وجود دارد، نام دیگری انتخاب کن یا برچسب فعلی را بررسی کن. اگر بررسی امضا در دسترس نیست، ببین برچسب امضا شده و کلید لازم نصب شده باشد.'],
  },
  'file-rules': {
    where: ['Advanced → Git tools → File rules and tracking.', 'حالت پیشرفته ← ابزارهای گیت ← «قواعد فایل و ردیابی».'],
    example: ['If report.tmp is missing from Changes, enter its project-relative path in Explain an ignored file. Use Write ignore rules only after checking the existing rules, so you can include any rules you want to keep.', 'اگر report.tmp در «تغییرات» نیست، مسیر نسبی آن نسبت به پروژه را در «توضیح فایل نادیده‌گرفته‌شده» وارد کن. پیش از «نوشتن قواعد نادیده‌گیری»، قواعد موجود را بخوان تا موارد لازم را در متن جدید نگه داری.'],
    result: ['Ignoring affects which files Git starts tracking. A move updates a tracked file’s path. Removing tracking can keep a copy on disk when that option is selected.', 'نادیده‌گیری روی شروع ردیابی فایل‌ها اثر می‌گذارد. جابه‌جایی مسیر فایل ردیابی‌شده را عوض می‌کند. اگر گزینهٔ نگهداری انتخاب شود، حذف ردیابی می‌تواند فایل را روی دیسک نگه دارد.'],
    fix: ['A file already tracked may still appear after adding an ignore rule. Check its tracked status first. Before removing a file, confirm whether you want to keep it on disk.', 'فایلی که قبلاً ردیابی شده ممکن است بعد از افزودن قاعده همچنان دیده شود. اول وضعیت ردیابی را بررسی کن. پیش از حذف، مشخص کن فایل روی دیسک بماند یا نه.'],
  },
  worktrees: {
    where: ['Advanced → Git tools → Worktrees and large projects.', 'حالت پیشرفته ← ابزارهای گیت ← «درخت‌های کاری و پروژه‌های بزرگ».'],
    example: ['Open main in one folder and add a worktree in a separate folder for review work. Use List worktrees to check both paths before moving or removing one.', 'main را در یک پوشه باز کن و برای کار بازبینی، در پوشه‌ای جدا درخت کاری بساز. پیش از جابه‌جایی یا حذف یکی از آن‌ها، هر دو مسیر را در فهرست بررسی کن.'],
    result: ['Worktrees share history but have different working folders. Submodules point at separately recorded Git projects. A sparse worktree selects which directories appear locally.', 'درخت‌های کاری تاریخچهٔ مشترک و پوشه‌های کاری جدا دارند. زیرماژول‌ها به پروژه‌های گیتِ جداگانه اشاره می‌کنند. درخت کاری کم‌حجم مشخص می‌کند کدام پوشه‌ها محلی دیده شوند.'],
    fix: ['Before removing a worktree, check it for work you have not saved. If a directory is missing, check whether it belongs to a submodule or was left out of sparse checkout.', 'پیش از حذف درخت کاری، ببین کار ذخیره‌نشده نداشته باشد. اگر پوشه‌ای پیدا نمی‌شود، بررسی کن زیرماژول نباشد یا از انتخاب پوشه‌های کم‌حجم جا نمانده باشد.'],
  },
  patches: {
    where: ['Advanced → Git tools → Patches and exports.', 'حالت پیشرفته ← ابزارهای گیت ← «وصله‌ها و خروجی‌ها».'],
    example: ['Choose Export a commit patch, enter the full version ID from History, and select a new .patch path. For a copy of the files at one version, use Export a folder snapshot.', '«خروجی وصلهٔ نسخه» را بزن، شناسهٔ کامل را از تاریخچه وارد کن و یک مسیر تازه با پسوند .patch انتخاب کن. برای کپی فایل‌های یک نسخه، «خروجی تصویر پوشه» را بزن.'],
    result: ['A patch contains changes, a ZIP or TAR contains a selected set of files, and a Git bundle can contain Git history. Applying a patch can change working files.', 'وصله تغییرات را دارد، ZIP یا TAR فایل‌های انتخابی را دارد و بستهٔ گیت می‌تواند تاریخچه را داشته باشد. اعمال وصله می‌تواند فایل‌های کاری را عوض کند.'],
    fix: ['Run Check whether a patch applies before applying it. If the check fails, verify that you chose the intended version or branch. Verify an incoming Git bundle before using it.', 'پیش از اعمال، «بررسی امکان اعمال وصله» را بزن. اگر بررسی رد شد، ببین شاخه یا نسخهٔ موردنظر را انتخاب کرده باشی. بستهٔ دریافتی گیت را قبل از استفاده بررسی کن.'],
  },
  diagnose: {
    where: ['Advanced → Git tools → Find when behavior changed.', 'حالت پیشرفته ← ابزارهای گیت ← «یافتن زمان تغییر رفتار».'],
    example: ['Enter the last version known to work as good and a version where you observed the bug as bad. Run the same simple check on each version DeKo asks you to inspect.', 'آخرین نسخهٔ سالمی که می‌شناسی را سالم و نسخه‌ای که مشکل در آن دیده می‌شود را مشکل‌دار معرفی کن. روی هر نسخه‌ای که برنامه نشان می‌دهد همان بررسی ساده را انجام بده.'],
    result: ['Git narrows the search between your choices. Finish bisection when done to close the search and return to normal project work.', 'گیت با پاسخ‌های تو بازهٔ جست‌وجو را کوچک‌تر می‌کند. بعد از پایان، جست‌وجوی دودویی را تمام کن تا پروژه به کار عادی برگردد.'],
    fix: ['Save unfinished work before the search. Use Skip if a candidate cannot be tested. Inconsistent tests or too many skipped versions can make the result uncertain.', 'قبل از جست‌وجو، کار نیمه‌تمام را ذخیره کن. اگر نسخه‌ای قابل‌آزمایش نیست آن را رد کن. آزمایش ناهماهنگ یا رد کردن نسخه‌های زیاد می‌تواند نتیجه را نامطمئن کند.'],
  },
  maintenance: {
    where: ['Advanced → Git tools → Configuration and maintenance. Command catalog is the second tab on the same page.', 'حالت پیشرفته ← ابزارهای گیت ← «پیکربندی و نگهداری». «فهرست فرمان‌ها» زبانهٔ دوم همان صفحه است.'],
    example: ['Open Show repository size before doing maintenance, or choose Check repository integrity if you suspect a problem. Use View common configuration to see the current values and where they come from.', 'پیش از نگهداری «نمایش اندازهٔ مخزن» را باز کن. اگر به مشکل مشکوکی، «بررسی یکپارچگی مخزن» را بزن. مقدارها و محل پیکربندی را در «نمایش پیکربندی‌های رایج» ببین.'],
    result: ['Inspection shows information about a local repository. This page also offers explicit controls for maintenance and selected local configuration changes.', 'بررسی، اطلاعات مخزن محلی را نشان می‌دهد. همین صفحه دکمه‌های مشخصی برای نگهداری و گزینه‌های منتخب پیکربندی محلی دارد.'],
    fix: ['If an integrity check reports errors, keep a copy of the folder before changing anything. Use the command catalog to look up unfamiliar terms rather than guessing what an action does.', 'اگر بررسی یکپارچگی خطا نشان داد، پیش از تغییر یک نسخهٔ جدا از پوشه نگه دار. اگر اصطلاحی را نمی‌شناسی، اثر عمل را در فهرست فرمان‌ها پیدا کن.'],
  },
  snapshots: {
    where: ['Switch to Advanced and open the project panel from the button at the end of the header. Look for Automatic snapshots or Open in another tool.', 'به حالت پیشرفته برو و از دکمهٔ انتهای نوار بالا پنل پروژه را باز کن. «نسخه‌های خودکار» یا «باز کردن با ابزار دیگر» را پیدا کن.'],
    example: ['If you want local snapshots for one specific tracked file, enter that file in the snapshot scope, read the indicated interval, and then confirm.', 'اگر از یک فایل مشخص و ردیابی‌شده نسخهٔ خودکار می‌خواهی، آن را در محدودهٔ نسخه‌ها وارد کن، فاصلهٔ زمانی را بخوان و بعد تأیید کن.'],
    result: ['Automatic snapshots keep local copies within the configured scope. The editor option opens a program already installed on your computer.', 'نسخه‌های خودکار نسخه‌های محلی را در محدودهٔ مشخص نگه می‌دارند. گزینهٔ ویرایشگر برنامه‌ای را باز می‌کند که از قبل روی رایانه نصب شده است.'],
    fix: ['If a tool does not open, check that it is installed. If a file is missing from snapshots, check whether it is tracked and included in the scope.', 'اگر ابزاری باز نمی‌شود، نصب بودنش را بررسی کن. اگر فایلی در نسخه‌های خودکار نیست، ببین ردیابی شده و در محدوده قرار دارد یا نه.'],
  },
  activity: {
    where: ['Advanced → Activity in the sidebar.', 'حالت پیشرفته ← «فعالیت‌ها» در نوار کناری.'],
    example: ['After sending versions, look at the latest row for the project and time. If it failed, return to Online copies and read the error for the same destination.', 'بعد از ارسال نسخه، آخرین ردیف را برای پروژه و زمان بررسی کن. اگر ناموفق بود، به «نسخه‌های آنلاین» برگرد و خطای همان مقصد را بخوان.'],
    result: ['The list shows recent operations and their status. Reading it leaves your files and versions untouched.', 'فهرست عملیات اخیر و نتیجه را نشان می‌دهد. خواندن آن فایل‌ها و نسخه‌ها را عوض نمی‌کند.'],
    fix: ['Check the project name and timestamp if the row looks unfamiliar. Refresh the relevant screen before deciding whether to retry.', 'اگر ردیفی آشنا نیست، نام پروژه و زمان را بررسی کن. پیش از تصمیم برای تلاش دوباره، صفحهٔ مربوط را تازه کن.'],
  },
  settings: {
    where: ['Select Settings in the sidebar. The language and workspace mode also appear in the top bar.', '«تنظیمات» را از نوار کناری باز کن. زبان و حالت فضای کار در نوار بالا هم هستند.'],
    example: ['Click فارسی for a right-to-left interface. In Settings, choose a readable text size and turn on reduced motion if you prefer.', 'برای رابط راست‌به‌چپ «فارسی» را بزن. در تنظیمات اندازهٔ متن خوانا انتخاب کن و اگر می‌خواهی حرکت‌ها کمتر باشند، کاهش حرکت را روشن کن.'],
    result: ['The interface updates to match your preferences. Switching mode controls which extra tools are visible.', 'رابط با تنظیماتت هماهنگ می‌شود. تغییر حالت تعیین می‌کند کدام ابزارهای اضافه دیده شوند.'],
    fix: ['If you accidentally switched languages, use فارسی or English in the header to switch back. A missing update service only affects checking for a newer version.', 'اگر اشتباهی زبان را عوض کردی، از فارسی یا English در نوار بالا برگرد. نبود سرویس به‌روزرسانی فقط روی بررسی نسخهٔ تازه اثر دارد.'],
  },
};
