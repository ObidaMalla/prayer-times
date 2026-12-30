import { useState } from "react";
import { Alert, Button, CircularProgress } from "@mui/material";
import { useSurahList } from "../hooks/useQuran";
import { useFavoriteSurahs } from "../hooks/useFavoriteSurahs";
import SurahReader from "../components/SurahReader";
import "./QuranPage.css";

// للبحث بس، والاسم المعروض بيضل مشكّل
const normalize = (text) =>
  text
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
    .replace(/[ٱأإآ]/g, "ا")
    .replace(/[یى]/g, "ي");

// onlyFavorites: إذا true منعرض المفضلة بس
export default function QuranPage({ onlyFavorites = false }) {
  const [selected, setSelected] = useState(null); // رقم السورة المفتوحة
  const [startAtEnd, setStartAtEnd] = useState(false); // نفتحها على آخر صفحة؟
  const [search, setSearch] = useState(""); // نص البحث
  const { favorites, toggleFavorite } = useFavoriteSurahs(); // المفضلة
  const { data: surahs, isPending, isError, refetch } = useSurahList();

  // منفتح سورة، ومنحدد من وين منبلش
  const openSurah = (number, fromEnd = false) => {
    setStartAtEnd(fromEnd);
    setSelected(number);
  };

  // صفحة القراءة
  if (selected) {
    return (
      <SurahReader
        key={selected} // كل سورة بتنعمل من جديد
        number={selected}
        startAtEnd={startAtEnd}
        onBack={() => setSelected(null)} // رجوع للفهرس
        onNext={() => openSurah(selected + 1)} // التالية من أولها
        onPrevious={() => openSurah(selected - 1, true)} // السابقة من آخرها
      />
    );
  }

  // التحميل
  if (isPending) {
    return (
      <div className="quran">
        <CircularProgress />
      </div>
    );
  }

  // الخطأ
  if (isError) {
    return (
      <Alert severity="error" action={<Button color="inherit" onClick={() => refetch()}>إعادة المحاولة</Button>}>
        تعذر جلب الفهرس
      </Alert>
    );
  }

  // فلترة المفضلة، وبعدين البحث
  const filtered = surahs
    .filter((s) => !onlyFavorites || favorites.includes(s.number))
    .filter((s) => normalize(s.name).includes(normalize(search)));

  return (
    <div className="quran">
      <h2>{onlyFavorites ? "★ السور المفضلة" : "القرآن الكريم"}</h2>

      {/* إذا ما في ولا سورة محفوظة */}
      {onlyFavorites && favorites.length === 0 && <p>لسا ما في سور مفضلة. اكبس ☆ على أي سورة بالفهرس.</p>}

      {/* مربع البحث */}
      <input className="quran__search" placeholder="ابحث عن سورة..." value={search} onChange={(e) => setSearch(e.target.value)} />

      {/* شبكة السور */}
      <div className="quran__grid">
        {filtered.map((surah) => (
          // غلاف فيه الكرت والنجمة، لأنه ما بيصير زر جوا زر
          <div key={surah.number} className="quran__item">
            <button className="quran__card" onClick={() => openSurah(surah.number)}>
              {/* رقم السورة جوا نجمة */}
              <span className="quran__star">{surah.number}</span>
              <strong>{surah.name}</strong>
              <small>{surah.revelationType === "Meccan" ? "مكية" : "مدنية"} • عدد الآيات: {surah.numberOfAyahs}</small>
            </button>

            {/* زر المفضلة */}
            <button className="quran__fav" aria-label="المفضلة" onClick={() => toggleFavorite(surah.number)}>
              {favorites.includes(surah.number) ? "★" : "☆"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}