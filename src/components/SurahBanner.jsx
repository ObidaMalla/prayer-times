import "./SurahBanner.css";

// surah: معلومات السورة يلي جاية مع كل آية من الـ API
export default function SurahBanner({ surah }) {
  return (
    <div className="banner">
      {/* النجمة اليمين: رقم السورة */}
      <span className="banner__star">
        <b>{surah.number}</b>
      </span>

      <div className="banner__center">
        <h3>{surah.name}</h3>
        <small>
          ❖ {surah.revelationType === "Meccan" ? "مكية" : "مدنية"} ❖ آياتها {surah.numberOfAyahs} ❖
        </small>
      </div>

      {/* النجمة اليسار: عدد الآيات */}
      <span className="banner__star">
        <b>{surah.numberOfAyahs}</b>
      </span>
    </div>
  );
}