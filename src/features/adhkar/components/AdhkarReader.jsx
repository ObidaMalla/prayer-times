import { useState, useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "./AdhkarReader.css";
import AdhkarScene from "./adhkarScene";

// أيقونة سهم، d هو شكل الخط
const Chevron = ({ d }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const RIGHT = "M9 5l7 7-7 7";
const LEFT = "M15 5l-7 7 7 7";

export default function AdhkarReader({ title, items, onBack }) {
  const [index, setIndex] = useState(0);
  const [done, setDone] = useState(() => items.map(() => 0));
  const [showDalil, setShowDalil] = useState(false);
  const swiperRef = useRef(null);

  const item = items[index];
  const current = done[index];
  const finished = current === item.count;
  const completed = done.filter((n, i) => n === items[i].count).length;

  // الخلفية بتتحدد من العنوان
  const theme = title.includes("صباح") ? "morning"
    : title.includes("مساء") ? "evening"
    : title.includes("صلاة") ? "prayer"   // أذكار بعد الصلاة
    : "sleep";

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
      // منستنى شوي وبعدين منقلب للذكر اللي بعدو
      setTimeout(() => {
        if (!swiperRef.current.destroyed) swiperRef.current.slideTo(index + 1);
      }, 400);
    }
  };

  return (
    <div className={`dhikr dhikr--${theme}`} dir="rtl">
      <div className="dhikr__sky" aria-hidden="true" />
      {/* الشمس عنصر لحالو، للصباح بس */}
      {theme === "morning" && <div className="dhikr__sun" aria-hidden="true" />}

      {/* الشريط العلوي: رجوع، عنوان، رقم الذكر، وتحتو الإنجاز */}
      <header className="dhikr__head">
        <button className="dhikr__icon" onClick={onBack} aria-label="رجوع"><Chevron d={RIGHT} /></button>
        <h2>{title}</h2>
        <span className="dhikr__page" dir="ltr">{index + 1} / {items.length}</span>
        <div className="dhikr__progress">
          <i style={{ width: `${(completed / items.length) * 100}%` }} />
        </div>
      </header>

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
                <div className={`dhikr__card ${it.text.length > 220 ? "dhikr__card--long" : ""}`}>
                  <p>{it.text}</p>
                  {it.source && <small>{it.source}</small>}

                  {/* الدليل: بيطلع تحت الذكر، ومنزل لعندو */}
                  {showDalil && i === index && (
                    <div
                      className="dhikr__dalil"
                      onAnimationStart={(e) =>
                        e.currentTarget.parentElement.scrollTo({ top: e.currentTarget.offsetTop - 16, behavior: "smooth" })
                      }
                    >
                      <strong>الدليل</strong>
                      {it.dalil}
                    </div>
                  )}
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </main>

      {/* رسمة التخت أو السجادة */}
      <AdhkarScene theme={theme} />

      {/* لوحة التحكم: كل الأزرار بمكان واحد */}
      <footer className="dhikr__dock">
        <button className="dhikr__icon" onClick={() => swiperRef.current.slidePrev()} disabled={index === 0} aria-label="السابق"><Chevron d={RIGHT} /></button>

        <div className="dhikr__info">
          <small>التكرار</small>
          <b>{item.count}</b>
        </div>

        <button className="dhikr__circle" onClick={tap} aria-label="تسبيح">
          <svg viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="54" />
            <circle cx="60" cy="60" r="54" pathLength="100" strokeDasharray={`${(current / item.count) * 100} 100`} />
          </svg>
          <span>{finished ? "✓" : current}</span>
        </button>

        <button className="dhikr__info" onClick={() => setShowDalil(!showDalil)} disabled={!item.dalil} aria-expanded={showDalil}>
          <small>الدليل</small>
          <b>{showDalil ? "إخفاء" : "عرض"}</b>
        </button>

        <button className="dhikr__icon" onClick={() => swiperRef.current.slideNext()} disabled={index === items.length - 1} aria-label="التالي"><Chevron d={LEFT} /></button>
      </footer>
    </div>
  );
}