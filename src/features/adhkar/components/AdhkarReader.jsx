import { useState, useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "./AdhkarReader.css";

export default function AdhkarReader({ title, items, onBack }) {
  const [index, setIndex] = useState(0);
  const [done, setDone] = useState(() => items.map(() => 0));
  const [showDalil, setShowDalil] = useState(false);
  const swiperRef = useRef(null);

  const item = items[index];
  const current = done[index];
  const finished = current === item.count;
  const completed = done.filter((n, i) => n === items[i].count).length;

  // السما بتتحدد من العنوان
  const theme = title.includes("صباح") ? "morning" : title.includes("مساء") ? "evening" : "sleep";

  const tap = (e) => {
    if (finished) return;
    const last = current + 1 === item.count;
    navigator.vibrate?.(last ? [100, 60, 100] : 50);
    e.currentTarget.animate(
      [{ transform: "scale(1)" }, { transform: "scale(0.9)" }, { transform: "scale(1)" }],
      { duration: 220 }
    );
    setDone(done.map((n, i) => (i === index ? n + 1 : n)));
    if (last) {
      setTimeout(() => {
        if (!swiperRef.current.destroyed) swiperRef.current.slideTo(index + 1);
      }, 400);
    }
  };

  return (
    <div className={`dhikr dhikr--${theme}`} dir="rtl">
      <div className="dhikr__sky" aria-hidden="true" />

      <header className="dhikr__head">
        <button className="dhikr__back" onClick={onBack} aria-label="رجوع">→</button>
        <h2>{title}</h2>
        <span className="dhikr__page" dir="ltr">{index + 1}/{items.length}</span>
      </header>

      {/* شريط الإنجاز */}
      <div className="dhikr__progress">
        <i style={{ width: `${(completed / items.length) * 100}%` }} />
      </div>

      <main className="dhikr__main">
        <Swiper
          dir="rtl"
          onSwiper={(swiper) => (swiperRef.current = swiper)}
          onSlideChange={(swiper) => {
            setIndex(swiper.activeIndex);
            setShowDalil(false);
          }}
        >
          {items.map((it, i) => (
            <SwiperSlide key={i}>
              <div className="dhikr__slide">
                <div className="dhikr__card">
                  <p>{it.text}</p>
                  {it.source && <small>[{it.source}]</small>}
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </main>

      <div className="dhikr__tools">
        <span>التكرار: {item.count}</span>
        {item.dalil && <button onClick={() => setShowDalil(true)}>الدليل</button>}
      </div>

      <footer className="dhikr__bar">
        <button className="dhikr__nav" onClick={() => swiperRef.current.slidePrev()} disabled={index === 0} aria-label="السابق">→</button>

        <button className="dhikr__circle" onClick={tap} aria-label="تسبيح">
          <svg viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="54" />
            <circle cx="60" cy="60" r="54" pathLength="100" strokeDasharray={`${(current / item.count) * 100} 100`} />
          </svg>
          <span>{finished ? "✓" : current}</span>
        </button>

        <button className="dhikr__nav" onClick={() => swiperRef.current.slideNext()} disabled={index === items.length - 1} aria-label="التالي">←</button>
      </footer>

      {/* الدليل: ورقة بتطلع من تحت */}
      {showDalil && (
        <div className="dhikr__overlay" onClick={() => setShowDalil(false)}>
          <div className="dhikr__sheet" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setShowDalil(false)}>إغلاق</button>
            <div>{item.dalil}</div>
          </div>
        </div>
      )}
    </div>
  );
}