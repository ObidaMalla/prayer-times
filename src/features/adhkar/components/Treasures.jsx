import { useState } from "react";
import "./Treasures.css";
import Ghufran from "./DhikrPages/Ghufran";
import Hirz from "./DhikrPages/Hirz";
import Baqiyat from "./DhikrPages/Baqiyat";
import Abwab from "./DhikrPages/Abwab";
import JabalDhahab from "./DhikrPages/JabalDhahab";
import Thaqilatan from "./DhikrPages/Thaqilatan";
import { AzamAjr } from "./DhikrPages/azamAjr";
import Najat from "./DhikrPages/Najat";
import BinaaJanna from "./DhikrPages/BinaaJanna";
import ZiyadaHasanat from "./DhikrPages/ZiyadaHasanat";
// محتوى الأقسام، المفتاح هو عنوان القسم
const contents = {
  "أسعد الناس بشفاعة النبي ﷺ": {
    dhikr: "لاَ إِلَهَ إِلاَّ اللَّهُ",
    hadith:
      "عَنْ أَبِي هُرَيْرَةَ أَنَّهُ قَالَ: قِيلَ يَا رَسُولَ اللَّهِ مَنْ أَسْعَدُ النَّاسِ بِشَفَاعَتِكَ يَوْمَ الْقِيَامَةِ؟ قَالَ رَسُولُ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ: «لَقَدْ ظَنَنْتُ يَا أَبَا هُرَيْرَةَ أَنْ لاَ يَسْأَلُنِي عَنْ هَذَا الْحَدِيثِ أَحَدٌ أَوَّلُ مِنْكَ لِمَا رَأَيْتُ مِنْ حِرْصِكَ عَلَى الْحَدِيثِ، أَسْعَدُ النَّاسِ بِشَفَاعَتِي يَوْمَ الْقِيَامَةِ، مَنْ قَالَ لاَ إِلَهَ إِلاَّ اللَّهُ، خَالِصًا مِنْ قَلْبِهِ، أَوْ نَفْسِهِ».",
  },
};

// الأقسام: العنوان والرمز
const sections = [
  ["🌙", "أسعد الناس بشفاعة النبي ﷺ"],
  ["🤲", "غفران الذنوب"],
  ["🛡️", "حرز من الشيطان"],
  ["🌱", "الباقيات الصالحات"],
  ["⚖️", "ثقيلتان وحبيبتان"],
  ["🌴", "بناء الجنة وغراسها"],
  ["🚪", "كلمات تفتح لها أبواب السماء"],
  ["🏔️", "خير من جبل ذهب"],
  ["⭐", "من أعظم الأذكار أجرًا"],
  ["📈", "زيادة الحسنات وتكثيرها"],
  ["🔥", "النجاة من النار"],
];

// الذكر مع الدليل والعدّاد
function Dhikr({ item }) {
  const [count, setCount] = useState(0);
  const [goal, setGoal] = useState(10); // الهدف
  const [times, setTimes] = useState(0); // كم مرة تحقق الهدف
  const [showHadith, setShowHadith] = useState(true);

  const tap = () => {
    const next = count >= goal ? 1 : count + 1; // بعد الهدف منبلش من جديد
    setCount(next);
    if (next === goal) setTimes(times + 1);
    navigator.vibrate?.(next === goal ? [100, 60, 100] : 40);
  };

  const changeGoal = (step) => {
    setGoal(Math.max(1, goal + step));
    setCount(0);
  };

  return (
    <>
      <p className="treasures__dhikr">{item.dhikr}</p>
      <button
        className="treasures__toggle"
        onClick={() => setShowHadith(!showHadith)}
      >
        {showHadith ? "إخفاء الدليل" : "إظهار الدليل"}
      </button>
      {showHadith && (
        <p className="treasures__hadith">
          {item.hadith} <span>{item.source}</span>
        </p>
      )}

      <footer className="treasures__bar">
        <div>
          <small>هدفك</small>
          <div className="treasures__goal">
            <button onClick={() => changeGoal(1)} aria-label="زيادة الهدف">
              +
            </button>
            <strong>{goal}</strong>
            <button onClick={() => changeGoal(-1)} aria-label="إنقاص الهدف">
              −
            </button>
          </div>
          <small>حققته {times} مرة</small>
        </div>

        <button
          className="treasures__circle"
          style={{ "--fill": `${(count / goal) * 360}deg` }}
          onClick={tap}
          aria-label="تسبيح"
        >
          <span>{count}</span>
        </button>

        <div>
          <small>إجمالي الأذكار</small>
          <strong dir="ltr">1/1</strong>
        </div>
      </footer>
    </>
  );
}
export default function Treasures({ onBack }) {
  const [open, setOpen] = useState(null);
  if (open === "غفران الذنوب") {
    return <Ghufran onBack={() => setOpen(null)} />;
  }
  if (open === "حرز من الشيطان") {
    return <Hirz onBack={() => setOpen(null)} />;
  }
  if (open === "الباقيات الصالحات") {
    return <Baqiyat onBack={() => setOpen(null)} />;
  }
  if (open === "كلمات تفتح لها أبواب السماء") {
    return <Abwab onBack={() => setOpen(null)} />;
  }
  if (open === "خير من جبل ذهب") {
    return <JabalDhahab onBack={() => setOpen(null)} />;
  }
  if (open === "ثقيلتان وحبيبتان") {
    return <Thaqilatan onBack={() => setOpen(null)} />;
  }
    if (open === "من أعظم الأذكار أجرًا") {
    return <AzamAjr onBack={() => setOpen(null)} />;
  }
    if (open === "النجاة من النار") {
    return <Najat onBack={() => setOpen(null)} />;
  }
    if (open === "بناء الجنة وغراسها") {
    return <BinaaJanna onBack={() => setOpen(null)} />;
  }
    if (open === "زيادة الحسنات وتكثيرها") {
    return <ZiyadaHasanat onBack={() => setOpen(null)} />;
  }
  return (
    <div className="treasures" dir="rtl">
      <button
        className="treasures__back"
        onClick={() => (open ? setOpen(null) : onBack())}
      >
        → رجوع
      </button>

      {open ? (
        <article className="treasures__page">
          <h2>{open}</h2>
          {contents[open] ? (
            <Dhikr item={contents[open]} />
          ) : (
            <p>المحتوى قريباً</p>
          )}
        </article>
      ) : (
        <>
          <header className="treasures__head">
            <h2>كنوز</h2>
            <p>كنوز من الذكر</p>
            <img src="/adhkar/treasures.png" alt="" />
          </header>

          <ul className="treasures__list">
            {sections.map(([icon, title], i) => (
              <li key={title} style={{ "--i": i }}>
                <button onClick={() => setOpen(title)}>
                  <span className="treasures__icon" aria-hidden="true">
                    {icon}
                  </span>
                  <span>{title}</span>
                  <b aria-hidden="true">‹</b>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
