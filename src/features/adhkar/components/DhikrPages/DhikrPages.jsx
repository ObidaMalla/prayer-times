import { useRef, useState } from "react";
import "./DhikrPages.css";

// سطر جديد بعد كل فاصلة
const lines = (text) => text.replace(/،\s*/g, "،\n");

const Arrow = ({ left, label, onClick, disabled }) => (
  <button type="button" className="gh-round" aria-label={label} onClick={onClick} disabled={disabled}>
    <svg viewBox="0 0 24 24"><path d={left ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} /></svg>
  </button>
);

export default function DhikrPages({ onBack, title, items }) {
  const [page, setPage] = useState(0);
  const [counts, setCounts] = useState(() => items.map(() => 0));
  const [goals, setGoals] = useState(() => items.map((item) => item.target));
  const [proof, setProof] = useState(false);
  const startX = useRef(null);

  const item = items[page];
  const count = counts[page];
  const goal = goals[page];
  const times = Math.floor(count / goal); // كم مرة تحقق الهدف
  const shown = count && count % goal === 0 ? goal : count % goal;
  const done = shown === goal;

  const go = (p) => {
    if (p < 0 || p >= items.length) return;
    setPage(p);
    setProof(false);
  };

  const tap = () => {
    setCounts(counts.map((c, i) => (i === page ? c + 1 : c)));
    navigator.vibrate?.((count + 1) % goal === 0 ? [100, 60, 100] : 40);
  };

  const changeGoal = (step) => {
    setGoals(goals.map((g, i) => (i === page ? Math.max(1, g + step) : g)));
    setCounts(counts.map((c, i) => (i === page ? 0 : c)));
  };

  // السحب بالإصبع أو بالماوس: لليمين للتالي (اتجاه عربي)، ولليسار للسابق
  const swipe = (e) => {
    if (startX.current === null) return;
    const dx = e.clientX - startX.current;
    startX.current = null;
    if (Math.abs(dx) > 60) go(page + (dx > 0 ? 1 : -1));
  };

  return (
    <section className="gh-page" dir="rtl"
      onPointerDown={(e) => {
        if (!e.target.closest("button")) startX.current = e.clientX; // الأزرار إلها كبستها
      }}
      onPointerUp={swipe} onPointerCancel={() => (startX.current = null)}>
      <header className="gh-top">
        <Arrow label="رجوع" onClick={onBack} />
        <h2>{title}</h2>
        <span dir="ltr">{page + 1} / {items.length}</span>
      </header>
      <div className="gh-progress"><i style={{ width: `${((page + 1) / items.length) * 100}%` }} /></div>

      <main className="gh-main">
        <article key={`${page}${proof}`} className="gh-card">
          {proof
            ? item.proof.map((p) => <p key={p} className="gh-proof">{lines(p)}</p>)
            : <p className="gh-dhikr">{lines(item.dhikr)}</p>}
        </article>
      </main>

      <footer className="gh-bar">
        <Arrow label="السابق" onClick={() => go(page - 1)} disabled={page === 0} />
        <div className="gh-box">
          <small>هدفك</small>
          <div className="gh-goal">
            <button type="button" aria-label="إنقاص الهدف" onClick={() => changeGoal(-1)}>−</button>
            <b>{goal}</b>
            <button type="button" aria-label="زيادة الهدف" onClick={() => changeGoal(1)}>+</button>
          </div>
          <small>حققته {times} مرة</small>
        </div>
        <button type="button" className={done ? "gh-count gh-done" : "gh-count"} onClick={tap} aria-label="عدّ">{shown}</button>
{item.proof?.length > 0 && (
  <button type="button" className="gh-box" onClick={() => setProof(!proof)}>
    <small>الدليل</small>
    <b>{proof ? "إخفاء" : "عرض"}</b>
  </button>
)}        <Arrow left label="التالي" onClick={() => go(page + 1)} disabled={page === items.length - 1} />
      </footer>
    </section>
  );
}