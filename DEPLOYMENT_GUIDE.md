# 🚀 دليل رفع المشروع على سيرفر حقيقي (Deployment Guide)

تم تجهيز هذا الدليل لرفع المشروع بأسرع طريقة باستخدام مجلد `server` الموجود بالفعل.

## 📋 المتطلبات (Prerequisites)

تأكد من أن الاستضافة (Hosting) توفر ما يلي:
- **PHP**: إصدار 8.1 أو أحدث.
- **MySQL**: قاعدة بيانات.
- **Composer**: (يفضل وجوده، ولكن يمكن رفع ملف `vendor` جاهزاً إذا لم يتوفر).
- **دعم Laravel**: معظم استضافات `cPanel` تدعم ذلك بسهولة.

---

## 🛠️ خطوات الرفع (Step-by-Step)

### 1️⃣ تجهيز الملفات محلياً (Preparation)

قبل الرفع، سنقوم بدمج ملفات الواجهة الأمامية (Frontend) مع الخلفية (Backend) لتسهيل الرفع.

1.  افتح مجلد `equestrian-club`.
2.  انسخ الملفات والمجلدات التالية:
    - `index.html`, `news.html`, `admin.html`, `dashboard.html`
    - `style.css`, `script.js`, `cms.js`
    - مجلد `assets`
3.  الصق هذه الملفات داخل مجلد: `server/public`.
    - *وافق على الاستبدال إذا طُلب منك ذلك.*

💡 **لماذا؟**: مجلد `server/public` هو "الواجهة" التي يراها الزوار. بوضع ملفات الـ HTML هناك، سيصبح الموقع جاهزاً للعمل مباشرة فور رفعه.

---

### 2️⃣ رفع الملفات (Upload)

1.  قم بضغط مجلد `server` بالكامل (بصيغة `zip.`).
2.  اذهب إلى لوحة تحكم الاستضافة (cPanel) -> **File Manager**.
3.  قم برفع الملف المضغوط إلى المجلد الرئيسي للاستضافة (غالباً `public_html` أو مجلد موازي له).
4.  فك الضغط (Extract).

**هيكلة الملفات المفضلة في cPanel:**
يُفضل وضع ملفات المشروع في مجلد خارج `public_html` (مثلاً `equestrian-app`)، ونقل محتويات `server/public` فقط إلى `public_html`. لكن للسهولة، يمكنك رفع كل شيء ثم ضبط المسارات.

**الطريقة الأسهل للمبتدئين:**
1.  ارفع محتويات مجلد `server` بالكامل **داخل** `public_html`.
2.  تأكد أن ملف `index.php` (الخاص بـ Laravel) موجود. *ملاحظة: إذا كنت تستخدم ملفات HTML الخاصة بك كصفحة رئيسية، تأكد أن السيرفر يقرأ `index.html` قبل `index.php` أو قم بإعادة تسمية `index.php` الخاص بـ Laravel إذا لم تكن بحاجة إليه كواجهة.* 
   - **توضيح هام**: مشروعك يعتمد على `index.html` كصفحة رئيسية، و `index.php` (الخاص بـ Laravel) لتشغيل الـ API. كلاهما يمكن أن يتعايشا، ولكن تأكد أن رابط الـ API في `cms.js` صحيح.

---

### 3️⃣ إعداد قاعدة البيانات (Database Setup)

1.  في cPanel، اذهب إلى **MySQL Database Wizard**.
2.  أنشئ قاعدة بيانات جديدة (مثلاً `equestrian_db`).
3.  أنشئ مستخدم جديد وأعطه كافة الصلاحيات على قاعدة البيانات.
4.  احفظ اسم القاعدة، اسم المستخدم، وكلمة المرور.

---

### 4️⃣ ضبط الإعدادات (Configuration)

1.  في **File Manager**، ابحث عن ملف `.env.example` في المجلد الذي رفعت إليه الملفات.
2.  أعد تسميته إلى `.env` (تأكد من تفعيل خيار إظهار الملفات المخفية "Show Hidden Files" في إعدادات cPanel).
3.  اضغط بيمين الفأرة -> **Edit**.
4.  عدل البيانات التالية:

```env
APP_NAME=EquestrianClub
APP_ENV=production
APP_DEBUG=false
APP_URL=https://your-domain.com

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=اسم_قاعدة_البيانات_التي_أنشأتها
DB_USERNAME=اسم_المستخدم
DB_PASSWORD=كلمة_المرور
```

5.  احفظ الملف.

---

### 5️⃣ تشغيل التثبيت (Installation)

إذا كان لديك صلاحية وصول للطرفية (Terminal/SSH) في الاستضافة:

```bash
cd /path/to/your/project
composer install --optimize-autoloader --no-dev
php artisan key:generate
php artisan migrate --force
php artisan storage:link
```

**إذا لم تتوفر Terminal (استضافات مشتركة عادية):**

1.  **قاعدة البيانات**: قم بتصدير (Export) قاعدة البيانات من جهازك المحلي (Localhost PHPMyAdmin) بصيغة `.sql`.
2.  اذهب إلى **PHPMyAdmin** في الاستضافة، واختر قاعدة البيانات الجديدة، ثم **Import** للملف.
3.  **مفتاح التطبيق**: يمكنك توليد المفتاح محلياً (`php artisan key:generate --show`) ونسخه ولصقه في ملف `.env` أمام `APP_KEY`.

---

### 6️⃣ الصلاحيات (Permissions)

تأكد من أن المجلدات التالية تملك صلاحية الكتابة (عادة 775 أو 755):
- `storage`
- `bootstrap/cache`

---

## ✅ التحقق (Verification)

1.  افتح موقعك: `https://your-domain.com` -> يجب أن تظهر صفحة `index.html` الخاصة بالنادي.
2.  جرب تسجيل الدخول للأدمن: `https://your-domain.com/admin.html`.
3.  تأكد أن الصور والأخبار يتم تحميلها (مما يعني أن الـ API يعمل).

---

## 🐛 حل المشاكل الشائعة

- **خطأ 500 (Server Error)**: تأكد من مجلدات `storage` لها صلاحيات كتابة، أو تأكد من إعدادات `.env` صحيحة.
- **الصور لا تظهر**: تأكد من تشغيل `php artisan storage:link` أو إنشاء اختصار رمزي يدوياً من `public/storage` إلى `storage/app/public`.
- **API لا يعمل**: تأكد من أن `cms.js` يشير إلى الرابط الصحيح (إذا كان السيرفر في مجلد فرعي).
