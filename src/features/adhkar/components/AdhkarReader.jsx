import { useState, useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react"; // الجزء المتحرك
import "swiper/css";
import "./AdhkarReader.css";

export default function AdhkarReader({ title, items, onBack }) {
  const [index, setIndex] = useState(0); // الذكر المعروض
  const [done, setDone] = useState(() => items.map(() => 0)); // كم مرة انكبس كل ذكر
  const swiperRef = useRef(null);
  const [openDalil, setOpenDalil] = useState(null); // رقم الذكر يلي دليله مفتوح
  const { count } = items[index];
  const current = done[index];
  const finished = current === count;
  // e: حدث الكبسة، منأخد منه الدائرة نفسها
  const tap = (e) => {
    if (finished) return; // خلص، ما منزيد

    const last = current + 1 === count; // هاي آخر مرة؟

    // اهتزاز الموبايل بالميلي ثانية: قصير، وآخر مرة رجتين
    // ?. مشان الأجهزة يلي ما بتدعمه ما تعطي خطأ
    navigator.vibrate?.(last ? [100, 60, 100] : 50);

    // رجّة على الشاشة: الدائرة بتروح يمين ويسار
    e.currentTarget.animate(
      [
        { transform: "translateX(0)" },
        { transform: "translateX(-7px)" },
        { transform: "translateX(7px)" },
        { transform: "translateX(-4px)" },
        { transform: "translateX(0)" },
      ],
      { duration: 250 }
    );

    setDone(done.map((n, i) => (i === index ? n + 1 : n)));

    // آخر كبسة: منستنى شوي لتبين الدائرة كاملة، وبعدين منقلب
    if (last) {
      setTimeout(() => {
        if (!swiperRef.current.destroyed) swiperRef.current.slideTo(index + 1);
      }, 400);
    }
  };

  return (
    <div className="dhikr" dir="rtl">
      <header className="dhikr__head">
        <button onClick={onBack}>→ رجوع</button>
        <h2>{title}</h2>
      </header>

      {/* 75%: الأذكار، سحب بين واحد والتاني */}
      <div className="dhikr__main">
        <Swiper
          dir="rtl"
          onSwiper={(swiper) => (swiperRef.current = swiper)}
          onSlideChange={(swiper) => setIndex(swiper.activeIndex)}
        >
          {items.map((item, i) => (
            <SwiperSlide key={i}>
                            <div className="dhikr__slide">
                              <div className="dhikr__content">
                  <p>{item.text}</p>
                  {item.source && <small>[{item.source}]</small>}

                  {/* الزر والدليل بس إذا الذكر إله دليل */}
                  {item.dalil && (
                    <>
                      <button
                        className="dhikr__dalil-btn"
                        onClick={() => setOpenDalil(openDalil === i ? null : i)} // فتح وتسكير
                      >
                        {openDalil === i ? "إخفاء الدليل" : "إظهار الدليل"}
                      </button>
                      {openDalil === i && <div className="dhikr__dalil">{item.dalil}</div>}
                    </>
                  )}
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      {/* 25%: العدد، الدائرة، الإجمالي */}
      <footer className="dhikr__bar">
        <div>
          <small>عدد مرات الذكر</small>
          <strong>{count}</strong>
        </div>

        <button className="dhikr__circle" onClick={tap} aria-label="تسبيح">
          <svg viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="54" />
            {/* الجزء الملون: نسبة يلي انعمل من العدد */}
            <circle cx="60" cy="60" r="54" pathLength="100" strokeDasharray={`${(current / count) * 100} 100`} />
          </svg>
          <span>{finished ? "✓" : current}</span>
        </button>

        <div>
          <small>إجمالي الأذكار</small>
          <strong dir="ltr">{index + 1}/{items.length}</strong>
        </div>
      </footer>
    </div>
  );
}