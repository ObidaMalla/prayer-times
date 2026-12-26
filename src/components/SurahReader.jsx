import { useState, useRef } from "react";
import { Alert, Box, Button, Chip, CircularProgress, Stack, Typography } from "@mui/material";
import { Swiper, SwiperSlide } from "swiper/react"; // مكتبة السحب
import "swiper/css"; // تنسيقها الأساسي، لازم
import { useSurah } from "../hooks/useQuran";

const QURAN_FONT = "'Amiri Quran', serif";

// منرمي أول 4 كلمات (البسملة)، والباقي بيضل بتشكيله
const removeBasmala = (text) => text.trim().split(/\s+/).slice(4).join(" ");

const chipStyle = { color: "#ffd782", border: "1px solid #e0b973", backgroundColor: "#15110d" };

const buttonStyle = {
  color: "#29231c",
  backgroundColor: "#e0b973",
  fontWeight: "bold",
  borderRadius: 10,
  paddingX: { xs: 1.5, sm: 3 },
  "&:hover": { backgroundColor: "#ffd782" },
  "&.Mui-disabled": { backgroundColor: "#5a4b3a", color: "#999" },
};

export default function SurahReader({ number, startAtEnd, onBack, onNext, onPrevious }) {
  const { data, isPending, isError, refetch } = useSurah(number);
  const [index, setIndex] = useState(startAtEnd ? -1 : 0); // -1 يعني آخر صفحة
  const swiperRef = useRef(null); // مشان الأزرار تتحكم بالـ Swiper

  // أرقام صفحات السورة بدون تكرار
  const pages = data ? [...new Set(data.ayahs.map((a) => a.page))] : [];
  const pageIndex = index === -1 ? pages.length - 1 : index;

  const hasBasmala = number !== 1 && number !== 9;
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

  if (isPending) {
    return (
      <Box sx={{ textAlign: "center" }}>
        <CircularProgress />
      </Box>
    );
  }

  if (isError) {
    return (
      <Alert severity="error" action={<Button color="inherit" onClick={() => refetch()}>إعادة المحاولة</Button>}>
        تعذر جلب السورة
      </Alert>
    );
  }

  return (
    <Box sx={{ textAlign: "center" }}>
      <Button onClick={onBack} sx={{ color: "#ffd782" }}>
        → رجوع للفهرس
      </Button>

      <Typography variant="h4" sx={{ color: "#ffd782", fontFamily: QURAN_FONT }}>
        {data.name}
      </Typography>

      <Stack direction="row" spacing={1} useFlexGap sx={{ justifyContent: "center", flexWrap: "wrap", marginY: 2 }}>
        <Chip label={`سورة رقم ${data.number}`} sx={chipStyle} />
        <Chip label={`عدد الآيات: ${data.numberOfAyahs}`} sx={chipStyle} />
        <Chip label={data.revelationType === "Meccan" ? "🕋 مكية" : "🕌 مدنية"} sx={chipStyle} />
      </Stack>

      <Swiper
        dir="rtl"
        autoHeight // ⭐ طول الصندوق حسب الصفحة المعروضة
        initialSlide={startAtEnd ? pages.length - 1 : 0}
        spaceBetween={6}
        onSwiper={(swiper) => {
          swiperRef.current = swiper;
          // ⭐ لما يحمل خط المصحف بيتغير طول النص، فمنعيد الحساب
          document.fonts.ready.then(() => {
            if (!swiper.destroyed) swiper.updateAutoHeight();
          });
        }}
        onSlideChange={(swiper) => {
          setIndex(swiper.activeIndex);
          window.scrollTo({ top: 0, behavior: "smooth" }); // ⭐ الصفحة الجديدة من أولها
        }}
        onTouchEnd={handleTouchEnd}
      >
        {pages.map((page, i) => (
          // ⭐ شلنا style={{ height: "auto" }}
          <SwiperSlide key={page}>
            {/* ⭐ شلنا height: "100%"، فالورقة على قد آياتها */}
            <Box sx={{ padding: { xs: 2, md: 5 }, borderRadius: 3, backgroundColor: "#f5efdc", color: "#1d1a14", border: "3px double #9a7b3f" }}>
              {hasBasmala && i === 0 && (
                <Typography sx={{ fontFamily: QURAN_FONT, fontSize: 28 }}>
                  بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                </Typography>
              )}

              <Box sx={{ fontFamily: QURAN_FONT, fontSize: { xs: 24, md: 30 }, lineHeight: 2.6, textAlign: "justify", textAlignLast: "center" }}>
                {data.ayahs
                  .filter((ayah) => ayah.page === page)
                  .map((ayah) => (
                    <span key={ayah.number}>
                      {hasBasmala && ayah.numberInSurah === 1 ? removeBasmala(ayah.text) : ayah.text}
                      <Box component="span" sx={{ color: "#8a6420", marginInline: 1 }}>
                        ﴿{ayah.numberInSurah.toLocaleString("ar-EG")}﴾
                      </Box>
                    </span>
                  ))}
              </Box>
            </Box>
          </SwiperSlide>
        ))}
      </Swiper>

      <Stack direction="row" spacing={1} useFlexGap sx={{ justifyContent: "space-between", alignItems: "center", marginTop: 3 }}>
        <Button onClick={goPrevious} disabled={isFirstPage && isFirstSurah} sx={buttonStyle}>
          {isFirstPage && !isFirstSurah ? "→ السورة السابقة" : "→ السابقة"}
        </Button>

        <Box>
          <Typography sx={{ color: "#ffd782" }}>صفحة {pages[pageIndex]}</Typography>
          <Typography variant="body2" sx={{ opacity: 0.6 }}>
            {pageIndex + 1} من {pages.length}
          </Typography>
        </Box>

        <Button onClick={goNext} disabled={isLastPage && isLastSurah} sx={buttonStyle}>
          {isLastPage && !isLastSurah ? "السورة التالية ←" : "التالية ←"}
        </Button>
      </Stack>
    </Box>
  );
}