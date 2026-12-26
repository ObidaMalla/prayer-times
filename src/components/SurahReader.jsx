import { useState, useRef, useEffect } from "react";
import { Alert, Button, CircularProgress } from "@mui/material";
import { Swiper, SwiperSlide } from "swiper/react"; // مكتبة السحب
import "swiper/css";
import { useSurah } from "../hooks/useQuran";
import { useLocalStorage } from "../hooks/useLocalStorage"; // لحفظ شكل القراءة
import "./SurahReader.css";
import SurahBanner from "./SurahBanner"; // لوحة اسم السورة
// منرمي أول 4 كلمات (البسملة)، والباقي بيضل بتشكيله
const removeBasmala = (text) => text.trim().split(/\s+/).slice(4).join(" ");

// أشكال القراءة التلاتة
const modes = [
  { key: "normal", label: "عادي" },
  { key: "stripes", label: "أبيض ورمادي" },
  { key: "colors", label: "ملوّن" },
];

export default function SurahReader({
  number,
  startAtEnd,
  onBack,
  onNext,
  onPrevious,
}) {
  const { data, isPending, isError, refetch } = useSurah(number);
  const [mode, setMode] = useLocalStorage("readMode", "normal"); // الشكل المختار
  const [index, setIndex] = useState(startAtEnd ? -1 : 0); // -1 يعني آخر صفحة
  const swiperRef = useRef(null); // مشان الأزرار تتحكم بالـ Swiper

  // لما يتغير الشكل منعيد حساب طول الصفحة
  useEffect(() => {
    if (swiperRef.current && !swiperRef.current.destroyed)
      swiperRef.current.updateAutoHeight();
  }, [mode]);

  // أرقام صفحات السورة بدون تكرار
  const pages = data ? [...new Set(data.ayahs.map((a) => a.page))] : [];
  const pageIndex = index === -1 ? pages.length - 1 : index;

  // أجزاء الصفحة المعروضة (ممكن صفحة فيها جزئين)
  const juz = data
    ? [
        ...new Set(
          data.ayahs
            .filter((a) => a.page === pages[pageIndex])
            .map((a) => a.juz),
        ),
      ]
    : [];

  const hasBasmala = number !== 1 && number !== 9; // الفاتحة والتوبة لا
  const isFirstPage = pageIndex === 0;
  const isLastPage = pageIndex === pages.length - 1;
  const isFirstSurah = number === 1;
  const isLastSurah = number === 114;

  // الأزرار: صفحة، وإذا خلصت الصفحات فسورة
  const goNext = () => {
    if (!isLastPage) swiperRef.current.slideNext();
    else if (!isLastSurah) onNext();
  };

  const goPrevious = () => {
    if (!isFirstPage) swiperRef.current.slidePrev();
    else if (!isFirstSurah) onPrevious();
  };

  // السحب بعد آخر صفحة أو قبل أول وحدة بينقلك لسورة تانية
  const handleTouchEnd = (swiper) => {
    const { startX, currentX, startY, currentY } = swiper.touches;
    const dx = currentX - startX;
    const dy = currentY - startY;
    if (Math.abs(dx) < 80 || Math.abs(dx) < Math.abs(dy)) return; // مو سحب أفقي

    if (dx > 0 && swiper.isEnd && !isLastSurah) onNext();
    if (dx < 0 && swiper.isBeginning && !isFirstSurah) onPrevious();
  };

  // التحميل
  if (isPending) {
    return (
      <div className="reader">
        <CircularProgress />
      </div>
    );
  }

  // الخطأ
  if (isError) {
    return (
      <Alert
        severity="error"
        action={
          <Button color="inherit" onClick={() => refetch()}>
            إعادة المحاولة
          </Button>
        }
      >
        تعذر جلب السورة
      </Alert>
    );
  }

  return (
    // الكلاس التاني بيحدد الشكل: reader--normal أو stripes أو colors
    <div className={`reader reader--${mode}`}>
      <button className="reader__back" onClick={onBack}>
        → رجوع للفهرس
      </button>
      {/* اللوحة فيها الاسم والرقم وعدد الآيات ومكية أو مدنية */}
      <SurahBanner surah={data} />

      {/* ضلت شارة الجزء بس، لأن الباقي صار باللوحة */}
      <div className="reader__chips">
        <span>📖 الجزء {juz.join(" و ")}</span>
      </div>
      {/* معلومات السورة */}
      <div className="reader__chips">
        <span>سورة رقم {data.number}</span>
        <span>عدد الآيات: {data.numberOfAyahs}</span>
        <span>{data.revelationType === "Meccan" ? "🕋 مكية" : "🕌 مدنية"}</span>
        <span>📖 الجزء {juz.join(" و ")}</span>
      </div>

      {/* المربعات التلاتة */}
      <div className="reader__modes">
        {modes.map((m) => (
          <button
            key={m.key}
            className={mode === m.key ? "active" : ""}
            onClick={() => setMode(m.key)}
          >
            {m.label}
          </button>
        ))}
      </div>

      <Swiper
        dir="rtl"
        autoHeight // الطول حسب الصفحة المعروضة
        initialSlide={startAtEnd ? pages.length - 1 : 0}
        spaceBetween={6}
        onSwiper={(swiper) => {
          swiperRef.current = swiper;
          // لما يحمل الخط منعيد حساب الطول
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
        {pages.map((page, i) => (
          <SwiperSlide key={page}>
            {/* ورقة المصحف */}
            <div className="reader__page">
              {hasBasmala && i === 0 && (
                <p className="reader__basmala">
                  بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                </p>
              )}

              <div className="reader__ayahs">
                {data.ayahs
                  .filter((ayah) => ayah.page === page) // آيات هالصفحة بس
                  .map((ayah) => (
                    // tone من 0 لـ 4: باقي القسمة على 5، فالألوان بتتكرر
                    <span
                      key={ayah.number}
                      className={`reader__ayah tone-${(ayah.numberInSurah - 1) % 5} ${ayah.numberInSurah % 2 === 0 ? "even" : ""}`}
                    >
                      {hasBasmala && ayah.numberInSurah === 1
                        ? removeBasmala(ayah.text)
                        : ayah.text}
                      <span className="reader__number">
                        ﴿{ayah.numberInSurah.toLocaleString("ar-EG")}﴾
                      </span>
                    </span>
                  ))}
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* السابقة يمين، التالية يسار */}
      <div className="reader__nav">
        <button onClick={goPrevious} disabled={isFirstPage && isFirstSurah}>
          {isFirstPage && !isFirstSurah ? "→ السورة السابقة" : "→ السابقة"}
        </button>

        <div>
          صفحة {pages[pageIndex]}
          <small>
            {pageIndex + 1} من {pages.length}
          </small>
        </div>

        <button onClick={goNext} disabled={isLastPage && isLastSurah}>
          {isLastPage && !isLastSurah ? "السورة التالية ←" : "التالية ←"}
        </button>
      </div>
    </div>
  );
}
