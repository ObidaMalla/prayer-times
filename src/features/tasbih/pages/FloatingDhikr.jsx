import { useState } from "react";

// عبارات بتمرق ببطء ورا المسبحة
const phrases = [
  "اذكر الله",
  "لعلها منجية من النار",
  "استغفروا ربكم إنه كان غفاراً",
  "الحمد لله",
  "الله أكبر",
  "سبحان الله وبحمده، سبحان الله العظيم",
  "لا إله إلا الله",
];

// أماكن النجوم ثابتة وموزعة
const stars = Array.from({ length: 90 }, (_, i) => ({
  left: (i * 37.7) % 100,
  top: (i * 23.3) % 75,
  size: (i % 3) + 1,
  delay: (i % 11) * 0.5,
}));

// قبة ومئذنتين، بيتكرروا بعرض الشاشة
const mosque =
  "M0 200V150H60V60L68 30L76 60V150H110V120Q110 70 170 55V35L173 55Q232 70 232 120V150H265V60L273 30L281 60V150H340V200Z";

export default function FloatingDhikr() {
  const [day, setDay] = useState(() => {
    try {
      return localStorage.getItem("tasbih-day") === "1";
    } catch {
      return false;
    }
  });
  const toggle = () => {
    setDay(!day);
    try {
      localStorage.setItem("tasbih-day", day ? "0" : "1");
    } catch {
      // التخزين مسكّر
    }
  };

  return (
    <>
      <div className={`night ${day ? "night--day" : ""}`} aria-hidden="true">
        {stars.map((s, i) => (
          <i
            key={i}
            style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size, animationDelay: `${s.delay}s` }}
          />
        ))}
        <b className="night__moon" />
        <b className="night__shooting" />
        {[1, 2, 3].map((n) => (
          <b key={n} className={`night__cloud night__cloud--${n}`} />
        ))}
        {/* الارتفاع بيتبع العرض، فما بينقص شي */}
        <svg viewBox="0 0 2040 200">
          {[0, 340, 680, 1020, 1360, 1700].map((x) => (
            <path key={x} d={mosque} transform={`translate(${x} 0)`} />
          ))}
        </svg>
      </div>
    <div className="dhikr-sky" aria-hidden="true">
      {phrases.map((text, i) => (
        <span
          key={text}
          className={i % 2 ? "from-left" : "from-right"}
          style={{
            top: `${8 + i * 12}%`,
            animationDuration: `${38 + (i % 3) * 9}s`,
            animationDelay: `${-i * 11}s`, // كل وحدة بتبلش من مكان
          }}
        >
          {text}
        </span>
      ))}
    </div>
      <button className="sky-toggle" onClick={toggle}>
        {day ? "🌙 ليل" : "☀️ نهار"}
      </button>
    </>
  );
}