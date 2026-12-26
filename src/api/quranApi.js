const BASE_URL = "https://api.alquran.cloud/v1";

// دالة مشتركة للطلبين، مشان ما نكرر الكود
async function getData(path) {
  const response = await fetch(`${BASE_URL}${path}`);
  // fetch ما بيرمي خطأ لحاله على 404 أو 500
  if (!response.ok) throw new Error("فشل جلب القرآن");
  const result = await response.json();
  return result.data;
}

export const getSurahList = () => getData("/surah"); // الفهرس
export const getSurah = (number) => getData(`/surah/${number}`); // سورة وحدة
export const getJuz = (number) => getData(`/juz/${number}/quran-uthmani`); // جزء وحد