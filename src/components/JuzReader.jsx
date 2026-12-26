import { Fragment, useState, useRef, useEffect } from "react";
import { Alert, Button, CircularProgress } from "@mui/material";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import { useJuz } from "../hooks/useQuran";
import { useLocalStorage } from "../hooks/useLocalStorage";
import "./SurahReader.css"; // نفس تنسيق قراءة السورة
import "./JuzReader.css";
import SurahBanner from "./SurahBanner";
// منرمي أول 4 كلمات (البسملة)
const removeBasmala = (text) => text.trim().split(/\s+/).slice(4).join(" ");

const modes = [
  { key: "normal", label: "عادي" },
  { key: "stripes", label: "أبيض ورمادي" },
  { key: "colors", label: "ملوّن" },
];

export default function JuzReader({ number, startAtEnd, onBack, onNext, onPrevious }) {
  const { data, isPending, isError, refetch } = useJuz(number);
  const [mode, setMode] = useLocalStorage("readMode", "normal");
  const [index, setIndex] = useState(startAtEnd ? -1 : 0); // -1 يعني آخر صفحة
  const swiperRef = useRef(null);

  // لما يتغير الشكل منعيد حساب الطول
  useEffect(() => {
    if (swiperRef.current && !swiperRef.current.destroyed) swiperRef.current.updateAutoHeight();
  }, [mode]);

  if (isPending) {
    return <div className="reader"><CircularProgress /></div>;
  }

  if (isError) {
    return (
      <Alert severity="error" action={<Button color="inherit" onClick={() => refetch()}>إعادة المحاولة</Button>}>
        تعذر جلب الجزء
      </Alert>
    );
  }

  const pages = [...new Set(data.ayahs.map((a) => a.page))]; // صفحات الجزء
  const pageIndex = index === -1 ? pages.length - 1 : index;
  const isFirstPage = pageIndex === 0;
  const isLastPage = pageIndex === pages.length - 1;

  const goNext = () => {
    if (!isLastPage) swiperRef.current.slideNext();
    else if (number < 30) onNext();
  };

  const goPrevious = () => {
    if (!isFirstPage) swiperRef.current.slidePrev();
    else if (number > 1) onPrevious();
  };

  // السحب بعد آخر صفحة أو قبل أول وحدة
  const handleTouchEnd = (swiper) => {
    const { startX, currentX, startY, currentY } = swiper.touches;
    const dx = currentX - startX;
    const dy = currentY - startY;
    if (Math.abs(dx) < 80 || Math.abs(dx) < Math.abs(dy)) return;
    if (dx > 0 && swiper.isEnd && number < 30) onNext();
    if (dx < 0 && swiper.isBeginning && number > 1) onPrevious();
  };

  return (
    <div className={`reader reader--${mode}`}>
      <button className="reader__back" onClick={onBack}>→ رجوع للأجزاء</button>
      <h2 className="reader__title">الجزء {number}</h2>

      <div className="reader__modes">
        {modes.map((m) => (
          <button key={m.key} className={mode === m.key ? "active" : ""} onClick={() => setMode(m.key)}>
            {m.label}
          </button>
        ))}
      </div>

      <Swiper
        dir="rtl"
        autoHeight
        initialSlide={startAtEnd ? pages.length - 1 : 0}
        spaceBetween={6}
        onSwiper={(swiper) => {
          swiperRef.current = swiper;
          document.fonts.ready.then(() => {
            if (!swiper.destroyed) swiper.updateAutoHeight();
          });
        }}
        onSlideChange={(swiper) => {
          setIndex(swiper.activeIndex);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onTouchEnd={handleTouchEnd}
      >
        {pages.map((page) => (
          <SwiperSlide key={page}>
            <div className="reader__page">
              <div className="reader__ayahs">
                {data.ayahs
                  .filter((ayah) => ayah.page === page)
                  .map((ayah) => {
                    const isStart = ayah.numberInSurah === 1; // بداية سورة؟
                    // الفاتحة (1) والتوبة (9) ما منقص منهم شي
                    const hasBasmala = isStart && ayah.surah.number !== 1 && ayah.surah.number !== 9;

                    return (
                      <Fragment key={ayah.number}>
                        {/* عنوان السورة لما تبلش */}
{isStart && <SurahBanner surah={ayah.surah} />}                        {hasBasmala && <p className="reader__basmala">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p>}

                        <span className={`reader__ayah tone-${(ayah.numberInSurah - 1) % 5} ${ayah.numberInSurah % 2 === 0 ? "even" : ""}`}>
                          {hasBasmala ? removeBasmala(ayah.text) : ayah.text}
                          <span className="reader__number">﴿{ayah.numberInSurah.toLocaleString("ar-EG")}﴾</span>
                        </span>
                      </Fragment>
                    );
                  })}
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      <div className="reader__nav">
        <button onClick={goPrevious} disabled={isFirstPage && number === 1}>
          {isFirstPage && number > 1 ? "→ الجزء السابق" : "→ السابقة"}
        </button>

        <div>
          صفحة {pages[pageIndex]}
          <small>{pageIndex + 1} من {pages.length}</small>
        </div>

        <button onClick={goNext} disabled={isLastPage && number === 30}>
          {isLastPage && number < 30 ? "الجزء التالي ←" : "التالية ←"}
        </button>
      </div>
    </div>
  );
}