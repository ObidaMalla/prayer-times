import { useState } from "react";
import JuzReader from "../components/JuzReader";
import "./QuranPage.css"; // نفس شكل كروت السور

// الأرقام من 1 لـ 30
const ajza = Array.from({ length: 30 }, (_, i) => i + 1);

export default function JuzPage() {
  const [selected, setSelected] = useState(null); // الجزء المفتوح
  const [startAtEnd, setStartAtEnd] = useState(false); // نفتحه على آخر صفحة؟

  const openJuz = (number, fromEnd = false) => {
    setStartAtEnd(fromEnd);
    setSelected(number);
  };

  // صفحة قراءة الجزء
  if (selected) {
    return (
      <JuzReader
        key={selected} // كل جزء بينعمل من جديد
        number={selected}
        startAtEnd={startAtEnd}
        onBack={() => setSelected(null)}
        onNext={() => openJuz(selected + 1)}
        onPrevious={() => openJuz(selected - 1, true)}
      />
    );
  }

  return (
    <div className="quran">
      <h2>أجزاء القرآن الكريم</h2>
      <div className="quran__grid">
        {ajza.map((number) => (
          <button key={number} className="quran__card" onClick={() => openJuz(number)}>
            <span className="quran__star">{number}</span>
            <strong>الجزء {number}</strong>
          </button>
        ))}
      </div>
    </div>
  );
}