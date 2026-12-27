import { useState } from "react";
import { Dialog } from "@mui/material"; // النافذة
import "./BookmarkDialog.css";

// بيحوّل الأرقام العربية (١٢) لأرقام عادية (12)، وبيشيل أي شي مو رقم
const toDigits = (text) =>
  text.replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/\D/g, "");

// surah: بيانات السورة، initial: رقم الآية المقترح
export default function BookmarkDialog({ surah, initial, onSave, onClose }) {
  const [value, setValue] = useState(String(initial)); // نص الحقل
  const [done, setDone] = useState(false); // انحفظ؟

  const first = surah.ayahs[0].numberInSurah; // أول آية متاحة
  const last = surah.ayahs.at(-1).numberInSurah; // آخر آية متاحة
  const number = Number(value); // النص كرقم
  const valid = number >= first && number <= last; // ضمن المتاح؟
  // النسبة من السورة كلها
  const percent = valid ? Math.round((number / surah.numberOfAyahs) * 100) : 0;

  // زر + و − : منضل بين أول وآخر آية
  const step = (n) => setValue(String(Math.min(last, Math.max(first, number + n))));

  const submit = (e) => {
    e.preventDefault(); // منمنع تحديث الصفحة
    if (!valid || done) return;
    onSave(number); // منحفظ
    setDone(true); // منعرض "انحفظت"
    setTimeout(onClose, 1100); // ومنسكر بعد ثانية تقريباً
  };

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs" slotProps={{ paper: { className: "mark" } }}>
      <form dir="rtl" onSubmit={submit}>
        {/* شريطة المصحف المعلقة */}
        <div className="mark__ribbon">{percent}%</div>

        <h3 className="mark__surah">{surah.name}</h3>
        <p>لأي آية وصلت؟</p>

        {/* حلقة بتتعبى حسب رقم الآية */}
        <div className="mark__ring">
          <svg viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="52" />
            <circle cx="60" cy="60" r="52" pathLength="100" strokeDasharray={`${percent} 100`} />
          </svg>
          <input
            autoFocus
            inputMode="numeric"
            aria-label="رقم الآية"
            value={value}
            onFocus={(e) => e.target.select()}
            onChange={(e) => setValue(toDigits(e.target.value))}
          />
          <small>من {surah.numberOfAyahs}</small>
        </div>

        {/* سحب سريع بين الآيات */}
        <div className="mark__slide">
          <button type="button" onClick={() => step(-1)} aria-label="الآية السابقة">−</button>
          <input
            type="range"
            min={first}
            max={last}
            value={valid ? number : first}
            aria-label="اختيار الآية"
            onChange={(e) => setValue(e.target.value)}
          />
          <button type="button" onClick={() => step(1)} aria-label="الآية التالية">+</button>
        </div>

        {/* نص الآية، مشان تتأكد إنها هي */}
        <div className="mark__preview">
          {valid ? surah.ayahs[number - first].text : `اكتب رقم بين ${first} و ${last}`}
        </div>

        <button className="mark__save" disabled={!valid}>
          {done ? "✓ انحفظت" : "احفظ مكاني"}
        </button>
      </form>
    </Dialog>
  );
}