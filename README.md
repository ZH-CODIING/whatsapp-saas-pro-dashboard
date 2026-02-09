# 🚀 WhatsApp ProSaaS - The Ultimate Automation Hub

[![React](https://img.shields.io/badge/React-19-blue.svg)](https://reactjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-green.svg)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Status](https://img.shields.io/badge/Status-Live-emerald.svg)]()

**WhatsApp ProSaaS** هو نظام متطور (SaaS) مصمم لإدارة أتمتة الواتساب بشكل كامل. يوفر النظام تجربة مستخدم استثنائية تعتمد على تقنيات الـ Glassmorphism والتصميم العصري المظلم (Dark Mode) مع دعم كامل للغتين العربية والإنجليزية.

---

## ✨ المميزات الرئيسية (Key Features)

### 📱 إدارة الأجهزة (Device Management)
*   **ربط فوري:** نظام ربط عبر رمز QR متطور وسلس.
*   **تعدد الجلسات:** إدارة حسابات واتساب متعددة من لوحة تحكم واحدة.
*   **حالة الاتصال الحية:** مراقبة لحظية لحالة الأجهزة (متصل، جاري التهيئة، يحتاج مسح).

### ✉️ المراسلة الذكية (Smart Messaging)
*   **الرسائل المباشرة (Direct Message):** واجهة دردشة عصرية تدعم النصوص والملفات (صور، فيديو، PDF).
*   **الإرسال الجماعي (Bulk Messaging):** 
    *   تنسيق تلقائي للأرقام واستخراجها من النصوص الخام.
    *   دعم رفع ملفات CSV/Text لاستيراد آلاف الأرقام.
    *   نظام تصفية الأرقام المكررة والغير صالحة.
    *   حملات ميديا مكثفة.

### 🛡️ لوحة الإدارة (Admin Command Center)
*   **التحكم بالبنية التحتية:** مراقبة جميع المستخدمين وجلساتهم النشطة.
*   **إدارة الاشتراكات:** إنشاء خطط أسعار وتعديل حدود الجلسات لكل فئة.
*   **الإنهاء الإجباري:** القدرة على قطع أي جلسة نشطة فوراً لأسباب أمنية.

### 🎨 التصميم وتجربة المستخدم (UI/UX)
*   **Responsive Design:** متوافق تماماً مع جميع الشاشات (Mobile, Tablet, Desktop).
*   **Glassmorphism:** تأثيرات بصرية شفافة وحديثة.
*   **Immersive Dark Mode:** وضع مظلم عميق يقلل إجهاد العين مع لمسات نيون (Neon Accents).
*   **Bi-lingual Support:** دعم كامل للغة العربية (RTL) والإنجليزية (LTR).

---

## 🛠️ التقنيات المستخدمة (Tech Stack)

*   **Frontend:** React 19 (Hooks, Context API).
*   **Styling:** Tailwind CSS (Custom configurations).
*   **Icons:** Lucide-style SVG Icons (Custom modern set).
*   **Animations:** CSS Keyframes & Tailwind Transitions.
*   **API Integration:** Fetch API with robust error handling.

---

## 🚀 جولة سريعة (Quick Start)

1.  **المصادقة:** سجل حساباً جديداً أو سجل دخولك باسم المستخدم.
2.  **الربط:** اذهب إلى "الأجهزة" واضغط على "ربط جهاز" وامسح كود QR.
3.  **الإرسال:** استخدم "المراسل السريع" لتجربة إرسال ملف، أو "الإرسال الجماعي" لبدء حملتك الأولى.

---

## 📁 هيكلية المشروع (Project Structure)

```
├── components/
│   ├── AdminPanel.tsx      # تحكم المسؤولين
│   ├── BulkCampaigns.tsx   # حملات الإرسال الجماعي
│   ├── Dashboard.tsx       # الإحصائيات والخطط
│   ├── DirectMessenger.tsx # المراسلة الفردية
│   ├── WhatsAppDevices.tsx # إدارة الجلسات والـ QR
│   └── ...                 # المكونات الأساسية (Header, Sidebar, Login)
├── services/
│   └── api.ts              # محرك الاتصال بالسيرفر
├── types.ts                # تعريفات البيانات (TypeScript)
├── translations.ts         # قاموس اللغات (AR/EN)
└── App.tsx                 # المحرك الرئيسي للتطبيق
```

---

## ⚖️ الترخيص (License)

هذا المشروع مرخص بموجب رخصة MIT - انظر ملف [LICENSE](LICENSE) لمزيد من التفاصيل.

---

<p align="center">
  تم تطويره بكل ❤️ بواسطة <b>Hossam & Gemini Pro</b>
  <br>
  <i>"قوة الأتمتة.. بين يديك"</i>
</p>
