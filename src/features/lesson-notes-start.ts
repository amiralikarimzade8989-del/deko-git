import type { Words } from './lessons';

export type LessonNotes = {
  where: Words;
  example: Words;
  result: Words;
  fix: Words;
};

export const starterNotes: Readonly<Record<string, LessonNotes>> = {
  welcome: {
    where: ['Start on Home. The left rail switches screens. The top bar changes language and opens search. The bottom bar shows the current path and progress.', 'از «خانه» شروع کن. نوار کناری صفحه را عوض می‌کند. از نوار بالا زبان و جست‌وجو را کنترل کن. نوار پایین مسیر فعلی و وضعیت کار را نشان می‌دهد.'],
    example: ['Imagine a folder named School project with a file named notes.txt. Save a version of notes.txt today and another after tomorrow’s edits. History lets you compare the two.', 'فرض کن پوشه‌ای به نام «پروژهٔ مدرسه» و فایلی به نام notes.txt داری. امروز یک نسخه ذخیره کن و بعد از ویرایش فردا نسخه‌ای دیگر بساز. در تاریخچه می‌توانی این دو را مقایسه کنی.'],
    result: ['Writing a file, saving a Git version, and sending the version online are three separate actions.', 'ذخیرهٔ فایل در ویرایشگر، ذخیرهٔ نسخه در گیت و ارسال آن به اینترنت سه کار جدا هستند.'],
    fix: ['If a project action takes you to the Git setup screen, install Git and reopen DeKo Git. The Guide still opens from the sidebar.', 'اگر با باز کردن پروژه به صفحهٔ نصب گیت رفتی، گیت را نصب کن و برنامه را دوباره باز کن. «راهنما» از نوار کناری در دسترس است.'],
  },
  open: {
    where: ['Home → Choose a folder. For a new folder, the creation screen displays the selected path before you confirm.', 'خانه ← «انتخاب پوشه». برای پوشهٔ تازه، صفحهٔ ساخت پیش از تأیید مسیر انتخابی را نشان می‌دهد.'],
    example: ['Choose Documents/School project. Select the folder itself, rather than notes.txt or all of Documents. If prompted, confirm Create project.', 'پوشهٔ Documents/School project را انتخاب کن. خود پوشه را بردار، نه notes.txt و نه کل Documents. اگر برنامه پرسید، «ساخت پروژه» را تأیید کن.'],
    result: ['A new tab shows the folder name. Existing files stay where they are. An ordinary folder only becomes a Git project after you confirm creation.', 'زبانه‌ای با نام پوشه باز می‌شود و فایل‌ها سر جای خودشان هستند. پوشهٔ معمولی فقط بعد از تأیید «ساخت پروژه» به پروژهٔ گیت تبدیل می‌شود.'],
    fix: ['If the tab asks about trust, check the path shown. If you selected the wrong folder, close that tab and choose again. If Git reports an ownership problem, use a folder you own or ask its owner.', 'اگر زبانه دربارهٔ اعتماد پرسید، مسیر نشان‌داده‌شده را بررسی کن. اگر پوشه اشتباه است، زبانه را ببند و دوباره انتخاب کن. اگر گیت دربارهٔ مالکیت خطا داد، از پوشهٔ خودت استفاده کن یا با صاحب پوشه هماهنگ کن.'],
  },
  changes: {
    where: ['Select the project tab, then Changes in the sidebar. The file list and the comparison are two parts of the same screen.', 'زبانهٔ پروژه و بعد «تغییرات» را در نوار کناری انتخاب کن. فهرست فایل‌ها و پیش‌نمایش مقایسه دو بخش همین صفحه‌اند.'],
    example: ['Add a sentence to notes.txt and save it in your editor. In DeKo, hit Refresh, click notes.txt to review it, then tick the box beside its name.', 'در notes.txt جمله‌ای اضافه و در ویرایشگر ذخیره‌اش کن. در دکو «تازه‌سازی» را بزن، روی notes.txt کلیک کن و تغییر را ببین. بعد کنار نام فایل تیک بزن.'],
    result: ['The selected count increases. Ticking a file only prepares it for a version. The file itself remains in your folder.', 'شمارندهٔ انتخاب‌شده بالا می‌رود. تیک زدن فقط فایل را برای ثبت در یک نسخه آماده می‌کند. خود فایل در پوشهٔ تو می‌ماند.'],
    fix: ['If the file is missing, check the editor saved it into this project, then click Refresh. An ignored file may need the Explain an ignored file tool. Untick anything you did not mean to save.', 'اگر فایل نیست، بررسی کن ویرایشگر آن را در همین پروژه ذخیره کرده باشد و بعد «تازه‌سازی» را بزن. برای فایل نادیده‌گرفته‌شده، «توضیح فایل نادیده‌گرفته‌شده» را ببین. تیک هر فایلی را که نمی‌خواستی ثبت شود بردار.'],
  },
  save: {
    where: ['Changes → Name this version → Save version. Review the project, work path, and selected files in the confirmation.', 'تغییرات ← «نام این نسخه» ← «ذخیرهٔ نسخه». در پنجرهٔ تأیید نام پروژه، مسیر کار و فایل‌های انتخاب‌شده را بررسی کن.'],
    example: ['Choose only notes.txt, type “Added the project outline,” and confirm. If your editor changed another file too, leave that file unticked so you can save it later.', 'فقط notes.txt را انتخاب کن، بنویس «طرح اولیهٔ پروژه را اضافه کردم» و تأیید کن. اگر فایل دیگری هم تغییر کرده، تیکش را بردار تا بعداً جداگانه ذخیره‌اش کنی.'],
    result: ['The new name appears in History. Edits that you did not choose may still appear in Changes. Nothing is sent to GitHub until you choose an online action.', 'نام تازه در «تاریخچه» دیده می‌شود. تغییراتی که انتخاب نکردی ممکن است در «تغییرات» بمانند. تا وقتی خودت عملیات آنلاین انتخاب نکنی چیزی به گیت‌هاب ارسال نمی‌شود.'],
    fix: ['A disabled Save version button usually means no file is chosen, the name is blank, the project is busy, or a file is in conflict. If asked for an author, fill in a name and email you want recorded with your versions, then retry.', 'غیرفعال بودن «ذخیرهٔ نسخه» معمولاً یعنی هیچ فایلی انتخاب نشده، نام خالی است، برنامه مشغول است یا فایلی تعارض دارد. اگر برنامه نام نویسنده خواست، نام و ایمیلی را وارد کن که می‌خواهی همراه نسخه‌ها ثبت شود و دوباره تلاش کن.'],
  },
  history: {
    where: ['Use History in the sidebar. Click one row to reveal its date, reference, and available actions.', 'در نوار کناری «تاریخچه» را باز کن. یک ردیف را انتخاب کن تا تاریخ، شناسه و کارهای قابل‌انجام را ببینی.'],
    example: ['Choose “Added the project outline” and click View changes. Look for notes.txt and the sentence you added.', '«طرح اولیهٔ پروژه را اضافه کردم» را انتخاب کن و «نمایش تغییرات» را بزن. دنبال notes.txt و جمله‌ای بگرد که اضافه کرده بودی.'],
    result: ['Viewing a version only reads its history. Choosing Undo saved version, then confirming, adds a new version that reverses the chosen one.', 'دیدن نسخه فقط تاریخچه را می‌خواند. با «بازگردانی نسخهٔ ذخیره‌شده» و تأیید آن، یک نسخهٔ جدید ساخته می‌شود که تغییر انتخابی را برمی‌گرداند.'],
    fix: ['If History is empty, save a first version. If the row is missing, clear the search and check the project tab. Use the recovery lesson before applying an undo.', 'اگر تاریخچه خالی است ابتدا یک نسخه ذخیره کن. اگر ردیف موردنظر نیست، جست‌وجو را پاک و زبانهٔ پروژه را بررسی کن. قبل از بازگردانی، درس «بازیابی» را بخوان.'],
  },
  branches: {
    where: ['Work paths → Create work path. The list marks which work path is current.', 'مسیرهای کار ← «ساخت مسیر کار». فهرست نشان می‌دهد الآن روی کدام مسیر هستی.'],
    example: ['Create a path named new-introduction from main. Keep the switch option selected, edit notes.txt, and save a version. Use Switch beside main to return.', 'از main شاخه‌ای با نام new-introduction بساز. گزینهٔ تغییر مسیر را نگه دار، notes.txt را ویرایش و یک نسخه ذخیره کن. بعد کنار main روی «تغییر» بزن تا برگردی.'],
    result: ['The new path appears and becomes current if you chose to switch. Saved changes made on it stay separate until you combine the paths.', 'مسیر تازه در فهرست می‌آید و اگر گزینهٔ تغییر را زده باشی، مسیر فعلی می‌شود. نسخه‌های آن جدا می‌مانند تا وقتی دو مسیر را با هم ترکیب کنی.'],
    fix: ['If switching would overwrite files, Git may stop the switch. Save or set unfinished work aside first. Enter a short path name without spaces and check that it does not already exist.', 'اگر جابه‌جایی فایل‌ها را بازنویسی کند، گیت ممکن است جلو تغییر مسیر را بگیرد. اول کارت را ذخیره کن یا موقتاً کنار بگذار. نامی کوتاه و بدون فاصله وارد کن و مطمئن شو قبلاً استفاده نشده است.'],
  },
  github: {
    where: ['Home → Sign in to GitHub. You can also connect an account from Settings or the GitHub section within Online copies.', 'خانه ← «ورود به گیت‌هاب». از تنظیمات یا بخش گیت‌هاب در «نسخه‌های آنلاین» هم می‌توانی حساب را وصل کنی.'],
    example: ['Click Continue with GitHub. When DeKo displays a code, open GitHub from the same dialog, paste the code there, and review the account shown before approving.', '«ادامه با گیت‌هاب» را بزن. وقتی کد آمد، از همان پنجره گیت‌هاب را باز کن، کد را در سایت وارد کن و قبل از تأیید ببین وارد حساب درست شده‌ای.'],
    result: ['The connected username appears in DeKo after approval. The browser handles signing in. Connecting the account itself does not send a project.', 'بعد از تأیید، نام حساب در دکو دیده می‌شود. ورود در مرورگر انجام می‌شود. صرفِ اتصال حساب، پروژه‌ای را ارسال نمی‌کند.'],
    fix: ['If the code expires, ask for a new one. If it never appears, check the internet and try again. Enter the code only on GitHub, and keep working locally if you do not need the connection yet.', 'اگر مهلت کد تمام شد، کد تازه بگیر. اگر کد نمایش داده نشد، اینترنت را بررسی کن و دوباره تلاش کن. کد را فقط در سایت گیت‌هاب وارد کن. اگر فعلاً اتصال لازم نداری به کار روی رایانه ادامه بده.'],
  },
  share: {
    where: ['Online copies → Add online copy. Then use Preview outgoing and Send online on the card for that destination.', 'نسخه‌های آنلاین ← «افزودن نسخهٔ آنلاین». سپس روی کارت همان مقصد، «پیش‌نمایش ارسال» و «ارسال آنلاین» را بزن.'],
    example: ['Save a local version first. In your GitHub project copy an HTTPS address like https://github.com/OWNER/PROJECT.git. Replace OWNER and PROJECT with the real values. Use origin as the destination name if you are adding the first online copy.', 'اول یک نسخهٔ محلی ذخیره کن. در گیت‌هاب نشانی HTTPS مانند https://github.com/OWNER/PROJECT.git را بردار و مقادیر واقعی مالک و پروژه را جایگزین کن. برای اولین مقصد می‌توانی از نام origin استفاده کنی.'],
    result: ['The selected online copy receives the saved versions on the current work path. Check the GitHub project and its visibility after sending.', 'نسخه‌های ذخیره‌شدهٔ مسیر فعلی به مقصد انتخابی می‌رسند. پس از ارسال، پروژه و سطح دسترسی‌اش را در گیت‌هاب بررسی کن.'],
    fix: ['If Send online is disabled, first save a version and make sure a work path is selected. If the server rejects the send, check the destination, access, and incoming changes. Review preview and visibility before retrying.', 'اگر «ارسال آنلاین» غیرفعال است، اول نسخه‌ای ذخیره کن و مطمئن شو یک مسیر کار انتخاب شده است. اگر سرور ارسال را نپذیرفت، مقصد، دسترسی و تغییرات ورودی را بررسی کن و بعد از دیدن پیش‌نمایش دوباره تلاش کن.'],
  },
  clone: {
    where: ['Home → Clone project. The dialog asks for an address, a parent folder, and a name for the copy.', 'خانه ← «دریافت پروژه». پنجره نشانی، پوشهٔ مقصد و نام پوشهٔ تازه را می‌خواهد.'],
    example: ['Select Documents as the parent and school-copy as the name. DeKo will place the repository in Documents/school-copy. Add a new browser URL only if it is the project’s Git address.', 'Documents را به‌عنوان پوشهٔ بالادست و school-copy را به‌عنوان نام انتخاب کن. دکو مخزن را در Documents/school-copy می‌گذارد. نشانی را از بخش دریافت مخزن بردار.'],
    result: ['A separate local folder and a new project tab appear. Your copy includes the project history Git downloaded.', 'یک پوشهٔ جدا و زبانهٔ جدید باز می‌شود. نسخهٔ محلی تاریخچه‌ای را که گیت دریافت کرده هم دارد.'],
    fix: ['Choose a new folder name if the destination is already used. For private projects, connect the account that has access or check your SSH setup.', 'اگر نام پوشهٔ مقصد قبلاً استفاده شده، نام جدید بگذار. برای پروژهٔ خصوصی حسابی را وصل کن که دسترسی دارد یا تنظیمات SSH را بررسی کن.'],
  },
  review: {
    where: ['Changes → click a changed file → choose Unified or Side by side. Use Choose section beside an available edit block.', 'تغییرات ← روی فایل تغییرکرده بزن ← «یکپارچه» یا «کنار هم» را انتخاب کن. کنار بخش موردنظر «انتخاب بخش» را بزن.'],
    example: ['If you fixed the title and added a paragraph, choose only the title block. Then switch to Show chosen changes and check what is selected.', 'اگر هم عنوان را اصلاح کرده‌ای و هم پاراگرافی اضافه کرده‌ای، فقط بخش عنوان را انتخاب کن. بعد «نمایش تغییرات انتخاب‌شده» را بزن و نتیجه را بررسی کن.'],
    result: ['You can prepare part of a supported text change for the next version. Other blocks remain available for later.', 'می‌توانی بخشی از تغییر یک فایل متنی پشتیبانی‌شده را برای نسخهٔ بعد آماده کنی. بخش‌های دیگر برای بعد باقی می‌مانند.'],
    fix: ['Some images and binary files have no selectable text sections. Choose the whole file if you want to save it. If you used Choose section by mistake, review and use Unchoose section.', 'بعضی عکس‌ها و فایل‌های دودویی بخش متنی قابل انتخاب ندارند. اگر می‌خواهی ذخیره‌شان کنی، کل فایل را انتخاب کن. برای انتخاب اشتباه، بعد از بررسی «لغو انتخاب بخش» را بزن.'],
  },
  restore: {
    where: ['Changes has Restore file for eligible working edits. History has Undo saved version after you select a saved version.', 'برای ویرایش‌های فعلیِ قابل‌بازیابی، در «تغییرات» «بازیابی فایل» را پیدا کن. برای نسخهٔ ذخیره‌شده، در «تاریخچه» نسخه را انتخاب و «بازگردانی نسخهٔ ذخیره‌شده» را بزن.'],
    example: ['If you overwrote one paragraph but have not saved a Git version, review the file preview first. If you already saved the change, open its history row and review Undo saved version.', 'اگر پاراگرافی را عوض کرده‌ای و هنوز نسخهٔ گیت نساخته‌ای، اول پیش‌نمایش فایل را ببین. اگر تغییر را در نسخه ثبت کرده‌ای، ردیفش را در تاریخچه باز کن و «بازگردانی نسخهٔ ذخیره‌شده» را بررسی کن.'],
    result: ['Restore file replaces working edits using the selected version and can keep a backup. Undo saved version adds a new reversal and keeps the earlier history visible.', '«بازیابی فایل» ویرایش جاری را با نسخهٔ انتخابی جایگزین می‌کند و می‌تواند پشتیبان نگه دارد. «بازگردانی نسخهٔ ذخیره‌شده» نسخه‌ای جبرانی اضافه می‌کند و تاریخچهٔ قبلی را نگه می‌دارد.'],
    fix: ['If the change has already been sent online, prefer a new reversal over rewriting shared history. Save or back up unsaved work before a reset or restoration.', 'اگر تغییر آنلاین شده، ایجاد نسخهٔ جبرانی معمولاً مناسب‌تر از بازنویسی تاریخچهٔ مشترک است. پیش از بازنشانی یا بازیابی از کار ذخیره‌نشده پشتیبان بگیر.'],
  },
  compare: {
    where: ['History → Graph, or switch to Advanced and click Compare. Ctrl+K opens the app search from other pages.', 'تاریخچه ← «نمودار»، یا حالت پیشرفته ← «مقایسه». Ctrl+K از صفحه‌های دیگر جست‌وجوی برنامه را باز می‌کند.'],
    example: ['Compare main with new-introduction to see how draft work differs from the main path. Search for “outline” to find a version using that word.', 'main و new-introduction را مقایسه کن تا تفاوت پیش‌نویس و مسیر اصلی را ببینی. کلمهٔ «طرح» را جست‌وجو کن تا نسخه‌ای با همین کلمه پیدا شود.'],
    result: ['History search, graph, and compare only show information. They leave the working files and current branch as they are.', 'جست‌وجو، نمودار و مقایسه فقط اطلاعات را نشان می‌دهند. فایل‌های کاری و شاخهٔ فعلی سر جای خودشان می‌مانند.'],
    fix: ['If two names show no changes, check whether both still point to the same version. If a name is unknown, copy its exact spelling from the work path list or a full version ID from History.', 'اگر تفاوتی دیده نمی‌شود، بررسی کن هر دو نام هنوز به یک نسخه اشاره نکنند. اگر نامی شناخته نشد، نام دقیق را از فهرست مسیرها یا شناسهٔ کامل را از تاریخچه بردار.'],
  },
};
