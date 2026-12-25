const BASE_URL = "https://api.aladhan.com/v1";

export async function getPrayerTimes(latitude, longitude) {
  // endpoint اسمه timings بياخد إحداثيات
  // بدون method: الـ API بيختار أقرب جهة حساب
  const response = await fetch(
    `${BASE_URL}/timings?latitude=${latitude}&longitude=${longitude}`
  );

  if (!response.ok) {
    throw new Error("فشل جلب أوقات الصلاة");
  }

  const result = await response.json();
  return result.data;
}