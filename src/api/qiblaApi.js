// دالة async: فيها انتظار. export: مشان نستوردها بملف تاني
export async function getQibla(latitude, longitude) { // بتاخد خط العرض والطول
  // fetch بيبعت الطلب، و await بينتظر الرد
  const response = await fetch(
    // رابط فيه إحداثياتك، ${} بتحط قيمة المتغير جوا النص
    `https://api.aladhan.com/v1/qibla/${latitude}/${longitude}`
  );

  if (!response.ok) { // إذا السيرفر رجع خطأ (400 أو 500)
    throw new Error("فشل جلب اتجاه القبلة"); // منرمي خطأ مشان يلتقطه useQuery
  }

  const result = await response.json(); // منحول الرد من JSON لكائن
  return result.data.direction; // منرجع الزاوية بس
}