// بيانات ثابتة ما بتتغير، فمكانها برا المكونات

// name: للعرض، key: اسمه بالـ API، color: لون الكرت
export const prayers = [
  { name: "الفجر", key: "Fajr", image: "/fajr.png", color: "#3949ab" },
  { name: "الشروق", key: "Sunrise", image: "/Sunrise.png", color: "#d35400" },
  { name: "الظهر", key: "Dhuhr", image: "/dhuhr.png", color: "#9a7209" },
  { name: "العصر", key: "Asr", image: "/asr.png", color: "#a0522d" },
  { name: "المغرب", key: "Maghrib", image: "/maghrib.png", color: "#8e3b6e" },
  { name: "العشاء", key: "Isha", image: "/isha.png", color: "#1f2a56" },
];

// الموقع الافتراضي قبل ما يختار المستخدم
export const MAKKAH = { latitude: 21.3891, longitude: 39.8579 };