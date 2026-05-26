# حل مشكلة PHP Language Server

## 🔴 المشكلة
PHP Language Server لا يعمل لأن PHP غير مثبت على جهازك أو غير موجود في متغيرات البيئة (PATH).

## ✅ الحل 1: تثبيت PHP على Windows

### الطريقة الأولى: باستخدام XAMPP (الأسهل)

1. **تحميل XAMPP**
   - اذهب إلى: https://www.apachefriends.org/download.html
   - حمّل النسخة لـ Windows (PHP 8.1 أو أحدث)

2. **التثبيت**
   - شغّل الملف المُحمّل
   - اختر المكونات: PHP, Apache, MySQL
   - أكمل التثبيت (عادة في `C:\xampp`)

3. **إضافة PHP للـ PATH**
   - افتح `Control Panel` → `System` → `Advanced system settings`
   - اضغط `Environment Variables`
   - تحت `System variables`، اختر `Path` واضغط `Edit`
   - اضغط `New` وأضف: `C:\xampp\php`
   - اضغط OK على كل النوافذ

4. **التحقق من التثبيت**
   ```powershell
   php --version
   ```
   يجب أن يظهر: `PHP 8.x.x`

### الطريقة الثانية: باستخدام Laragon (موصى به للـ Laravel)

1. **تحميل Laragon**
   - اذهب إلى: https://laragon.org/download/
   - حمّل `Laragon Full`

2. **التثبيت**
   - شغّل الملف المُحمّل
   - اتبع التعليمات

3. **Laragon يضيف PHP تلقائياً للـ PATH**

4. **التحقق**
   ```powershell
   php --version
   composer --version
   ```

---

## ✅ الحل 2: إذا كان PHP مثبت لكن غير موجود في PATH

### إيجاد مسار PHP

```powershell
# ابحث عن php.exe في جهازك
Get-ChildItem -Path C:\ -Filter php.exe -Recurse -ErrorAction SilentlyContinue
```

ثم أضف المسار للـ PATH كما في الخطوة 3 أعلاه.

---

## ✅ الحل 3: تكوين VS Code بدون تثبيت PHP محلياً

إذا كنت ستعمل فقط على الكود ولن تُشغّل Laravel محلياً:

1. افتح VS Code Settings (`Ctrl+,`)
2. ابحث عن: `PHP Language Server`
3. اختر `Intelephense` أو `PHPCS`
4. **عطّل** الـ validation:
   ```json
   "php.validate.enable": false
   ```

**لكن هذا غير موصى به** لأنك ستحتاج PHP عند النشر.

---

## ✅ الحل 4: استخدام Docker (متقدم)

إذا كنت تفضل عدم تثبيت PHP مباشرة:

1. ثبّت Docker Desktop: https://www.docker.com/products/docker-desktop/
2. استخدم Laravel Sail أو صورة PHP جاهزة

---

## 🔄 بعد تثبيت PHP

1. **أعد تشغيل VS Code بالكامل**
2. **أعد تحميل النافذة**: `Ctrl+Shift+P` → `Developer: Reload Window`
3. **تحقق من PHP Language Server**: يجب أن يعمل الآن ✅

---

## 📌 ملاحظة

- أنا قمت بإنشاء ملف `composer.json` و `.vscode/settings.json` لك
- لكن يجب تثبيت PHP أولاً حتى يعمل Language Server

---

## ❓ إذا استمرت المشكلة

تحقق من:
1. Extension المُستخدم في VS Code (PHP Intelephense أو PHP IntelliSense)
2. إعادة تثبيت الـ extension
3. التأكد من تفعيل الـ extension
