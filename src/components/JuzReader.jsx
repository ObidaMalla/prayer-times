import { Fragment, useState, useRef, useEffect } from "react";
import { Alert, Button, CircularProgress } from "@mui/material";
import { Swiper, SwiperSlide } from "swiper/react"; // مكتبة السحب
import "swiper/css";
import { useJuz } from "../hooks/useQuran";
import { useLocalStorage } from "../hooks/useLocalStorage"; // لحفظ شكل القراءة
import { useBookmarks } from "../hooks/useBookmarks"; // المحفوظات
import SurahBanner from "./SurahBanner"; // لوحة اسم السورة
import BookmarkDialog from "./BookmarkDialog"; // نافذة الحفظ
import "./SurahReader.css"; // نفس تنسيق قراءة السورة
import "./JuzReader.css";
 
// منرمي أول 4 كلمات (البسملة)
const removeBasmala = (text) => text.trim().split(/\s+/).slice(4).join(" ");

// أشكال القراءة التلاتة
const modes = [
  { key: "normal", label: "عادي" },
  { key: "stripes", label: "أبيض ورمادي" },
  { key: "colors", label: "ملوّن" },
];

// startSurah و startAyah: الآية المحفوظة يلي بدنا نفتح على صفحتها
export default function JuzReader({ number, startAtEnd, startSurah, startAyah, onBack, onNext, onPrevious }) {
  const { data, isPending, isError, refetch } = useJuz(number);
  const [mode, setMode] = useLocalStorage("readMode", "normal");
  const [index, setIndex] = useState(null); // null يعني لسا ما قلّبنا
  const [saving, setSaving] = useState(null); // السورة يلي عم نحفظها، أو null
  const { bookmarks, saveBookmark } = useBookmarks();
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

  // من أي صفحة منبلش: الأخيرة، أو صفحة الآية المحفوظة، أو الأولى
  let firstIndex = 0;
  if (startAtEnd) firstIndex = pages.length - 1;
  else if (startAyah) {
    const target = data.ayahs.find((a) => a.surah.number === startSurah && a.numberInSurah === startAyah);
    if (target) firstIndex = pages.indexOf(target.page);
  }

  const pageIndex = index ?? firstIndex;
  const isFirstPage = pageIndex === 0;
  const isLastPage = pageIndex === pages.length - 1;

  // آيات الصفحة المعروضة
  const pageAyahs = data.ayahs.filter((a) => a.page === pages[pageIndex]);
  // السور الموجودة بهالصفحة، كل وحدة مرة (Map بيشيل المكرر)
  const pageSurahs = [...new Map(pageAyahs.map((a) => [a.surah.number, a.surah])).values()];

  // هل الآية محفوظة؟
  const isMarked = (ayah) =>
    bookmarks.some((b) => b.surah === ayah.surah.number && b.ayah === ayah.numberInSurah);

  // منفتح النافذة لسورة معينة، ومعها آياتها الموجودة بهالجزء بس
  const openDialog = (surah) =>
    setSaving({ ...surah, ayahs: data.ayahs.filter((a) => a.surah.number === surah.number) });

  // منحفظ، ومعها رقم الجزء مشان نرجع إله
  const save = (ayahNumber) =>
    saveBookmark({
      juz: number,
      surah: saving.number,
      name: saving.name,
      ayah: ayahNumber,
      total: saving.numberOfAyahs,
      page: saving.ayahs.find((a) => a.numberInSurah === ayahNumber).page,
    });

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
      <button className="reader__back" onClick={onBack}>→ رجوع</button>
      <h2 className="reader__title">الجزء {number}</h2>
 
      {/* أزرار الأشكال (موجودة، لا تلمسها) */}
      <div className="reader__modes">
        {modes.map((m) => (
          <button key={m.key} className={mode === m.key ? "active" : ""} onClick={() => setMode(m.key)}>
            {m.label}
          </button>
        ))}
      </div>
       {/* 👇 المقطع الجديد هون */}
      {/* صندوق ثابت فيه زر حفظ لكل سورة بالصفحة */}
      <div className="mark-bar">
        {pageSurahs.map((surah) => (
          <button key={surah.number} className="mark-open" onClick={() => openDialog(surah)}>
            {pageSurahs.length === 1 ? "احفظ مكاني" : `احفظ في ${surah.name}`}
          </button>
        ))}
      </div>

        {saving && (
        <BookmarkDialog
          surah={saving}
          // المقترح: أول آية من هالسورة بالصفحة المعروضة
          initial={pageAyahs.find((a) => a.surah.number === saving.number).numberInSurah}
          onSave={save}
          onClose={() => setSaving(null)}
        />
      )}

      <Swiper
        dir="rtl"
        autoHeight
        initialSlide={firstIndex}
        spaceBetween={6}
        onSwiper={(swiper) => {
          swiperRef.current = swiper;
          document.fonts.ready.then(() => {
            if (swiper.destroyed) return;
            swiper.updateAutoHeight();
            // إذا فتحنا من المحفوظات منروح لعند الآية
            if (startAyah) {
              swiper.slides[firstIndex]
                ?.querySelector(".reader__ayah--mark")
                ?.scrollIntoView({ block: "center", behavior: "smooth" });
            }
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
                        {/* لوحة السورة لما تبلش */}
                        {isStart && <SurahBanner surah={ayah.surah} />}
                        {hasBasmala && <p className="reader__basmala">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p>}

                        <span className={`reader__ayah tone-${(ayah.numberInSurah - 1) % 5} ${ayah.numberInSurah % 2 === 0 ? "even" : ""} ${isMarked(ayah) ? "reader__ayah--mark" : ""}`}>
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