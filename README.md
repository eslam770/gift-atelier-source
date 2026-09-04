# Gift Atelier — متجر هدايا وتصميمات مخصصة

متجر إلكتروني متكامل وتجربة تجارية فخمة لبيع الهدايا، الكتب، والقرطاسية، مع نظام طلبات تجهيز وتصميم هدايا مخصصة ولوحة تحكم متطورة.

---

## 🛠️ التقنيات المستخدمة (Tech Stack)

### Frontend (الواجهة الأمامية):
- **React 18** + **TypeScript**
- **Vite** للبناء السريع والتطوير
- **Tailwind CSS** للتصميم والتنسيق العصري
- **Lucide React** للأيقونات الفاخرة
- تصميم تفاعلي متجاوب بالكامل (Mobile & Desktop) ويدعم RTL

### Backend (الخادم وقاعدة البيانات):
- **Node.js** + **Express** + **TypeScript**
- **SQLite** (`better-sqlite3`) مع نمط WAL للأداء السريع
- **JWT** للمصادقة وتفويض الصلاحيات (Admin / Customer)
- **Multer** لرفع وإدارة الصور والملفات
- **Zod** للتحقق من البيانات (Validation)

---

## 🚀 البدء والتشغيل (Getting Started)

### 1. تثبيت الاعتماديات (Dependencies)
```bash
npm install
```

### 2. تجهيز قاعدة البيانات بالبيانات الأولية (Seed Database)
```bash
npm run seed
```

### 3. تشغيل المشروع في وضع التطوير (Dev Mode)
يقوم هذا الأمر بتشغيل الخادم (Backend) والواجهة (Frontend) معاً:
```bash
npm run dev
```

- الواجهة الأمامية: `http://localhost:5173`
- الخادم والـ API: `http://localhost:3001`

---

## 🔑 الحسابات الافتراضية للتجربة

- **حساب الإدارة (Admin):**
  - البريد: `admin@example.com`
  - كلمة المرور: `admin123`

- **حساب العميل (Customer):**
  - البريد: `customer@example.com`
  - كلمة المرور: `customer123`
