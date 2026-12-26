import { useState, useRef } from "react"; // state للصفحة، و ref لمكان اللمس
import { Alert, Box, Button, Chip, CircularProgress, Stack, Typography } from "@mui/material";
import { useSurah } from "../hooks/useQuran";

const QURAN_FONT = "'Amiri Quran', serif"; // خط المصحف

// منرمي أول 4 كلمات (البسملة)، والباقي بيضل بتشكيله
const removeBasmala = (text) => text.trim().split(/\s+/).slice(4).join(" ");

// تنسيق شارات المعلومات
const chipStyle = { color: "#ffd782", border: "1px solid #e0b973", backgroundColor: "#15110d", fontSize: 15 };

// تنسيق زرّي التنقل
const buttonStyle = {
  color: "#29231c",
  backgroundColor: "#e0b973",
  fontWeight: "bold",
  borderRadius: 10,
  paddingX: { xs: 1.5, sm: 3 },
  "&:hover": { backgroundColor: "#ffd782" },
  "&.Mui-disabled": { backgroundColor: "#5a4b3a", color: "#999" },
};

// startAtEnd: نفتح على آخر صفحة؟ (لما نرجع من السورة يلي بعدها)
export default function SurahReader({ number, startAtEnd, onBack, onNext, onPrevious }) {
  const { data, isPending, isError, refetch } = useSurah(number);
  // -1 معناها "آخر صفحة"، لأنه لسا ما منعرف كم صفحة قبل ما توصل البيانات
  const [index, setIndex] = useState(startAtEnd ? -1 : 0);
  const touchStart = useRef(null); // من وين بلش السحب

  // أرقام صفحات السورة بدون تكرار
  const pages = data ? [...new Set(data.ayahs.map((a) => a.page))] : [];
  // الترتيب الفعلي للصفحة الحالية
  const pageIndex = index === -1 ? pages.length - 1 : index;
  const currentPage = pages[pageIndex]; // رقم الصفحة بالمصحف
  const ayahs = data ? data.ayahs.filter((a) => a.page === currentPage) : [];

  // البسملة مو للفاتحة والتوبة
  const hasBasmala = number !== 1 && number !== 9;

  const isFirstPage = pageIndex === 0;
  const isLastPage = pageIndex === pages.length - 1;
  const isFirstSurah = number === 1; // الفاتحة، ما قبلها شي
  const isLastSurah = number === 114; // الناس، ما بعدها شي

  // منطلع لأول الشاشة
  const scrollUp = () => window.scrollTo({ top: 0, behavior: "smooth" });

  // يا صفحة تالية، يا سورة تالية
  const goNext = () => {
    if (!data) return; // لسا ما وصلت البيانات
    if (!isLastPage) setIndex(pageIndex + 1);
    else if (!isLastSurah) onNext();
    scrollUp();
  };

  // يا صفحة سابقة، يا سورة سابقة
  const goPrevious = () => {
    if (!data) return;
    if (!isFirstPage) setIndex(pageIndex - 1);
    else if (!isFirstSurah) onPrevious();
    scrollUp();
  };

  // منسجل مكان الإصبع أول ما يلمس
  const handleTouchStart = (e) => {
    touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  // لما يرفع إصبعه منحسب المسافة
  const handleTouchEnd = (e) => {
    if (!touchStart.current) return;
    const dx = e.changedTouches[0].clientX - touchStart.current.x; // أفقي
    const dy = e.changedTouches[0].clientY - touchStart.current.y; // عمودي
    touchStart.current = null;

    // لازم السحب يكون أفقي وأطول من 60px
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy)) return;

    // سحب لليمين = التالية، لليسار = السابقة
    if (dx > 0) goNext();
    else goPrevious();
  };

  return (
    <Box>
      <Button onClick={onBack} sx={{ color: "#ffd782", marginBottom: 2 }}>
        → رجوع للفهرس
      </Button>

      {/* التحميل */}
      {isPending && (
        <Box sx={{ textAlign: "center" }}>
          <CircularProgress />
        </Box>
      )}

      {/* الخطأ */}
      {isError && (
        <Alert severity="error" action={<Button color="inherit" onClick={() => refetch()}>إعادة المحاولة</Button>}>
          تعذر جلب السورة
        </Alert>
      )}

      {data && (
        <Box
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          sx={{
            padding: { xs: 2, md: 5 },
            borderRadius: 6,
            backgroundColor: "rgba(0,0,0,0.5)",
            border: "1px solid #e0b973",
            textAlign: "center",
            touchAction: "pan-y", // العمودي للمتصفح، والأفقي إلنا
          }}
        >
          {/* اسم السورة */}
          <Typography variant="h4" sx={{ color: "#ffd782", fontFamily: QURAN_FONT }}>
            {data.name}
          </Typography>

          {/* شارات المعلومات */}
          <Stack direction="row" spacing={1} useFlexGap sx={{ justifyContent: "center", flexWrap: "wrap", marginTop: 2 }}>
            <Chip label={`سورة رقم ${data.number}`} sx={chipStyle} />
            <Chip label={`عدد الآيات: ${data.numberOfAyahs}`} sx={chipStyle} />
            <Chip label={data.revelationType === "Meccan" ? "🕋 مكية" : "🕌 مدنية"} sx={chipStyle} />
          </Stack>

          {/* البسملة بأول صفحة بس */}
          {hasBasmala && isFirstPage && (
            <Typography sx={{ fontFamily: QURAN_FONT, fontSize: 28, marginTop: 3 }}>
              بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
            </Typography>
          )}

          {/* آيات الصفحة الحالية */}
          <Box sx={{ fontFamily: QURAN_FONT, fontSize: { xs: 24, md: 30 }, lineHeight: 2.6, textAlign: "justify", textAlignLast: "center", marginTop: 3 }}>
            {ayahs.map((ayah) => (
              <span key={ayah.number}>
                {hasBasmala && ayah.numberInSurah === 1 ? removeBasmala(ayah.text) : ayah.text}
                <Box component="span" sx={{ color: "#e0b973", marginInline: 1 }}>
                  ﴿{ayah.numberInSurah.toLocaleString("ar-EG")}﴾
                </Box>
              </span>
            ))}
          </Box>

          {/* أزرار التنقل: السابقة يمين، التالية يسار */}
          <Stack direction="row" spacing={1} useFlexGap sx={{ justifyContent: "space-between", alignItems: "center", marginTop: 4 }}>
            {/* بينطفي بس بأول الفاتحة */}
            <Button onClick={goPrevious} disabled={isFirstPage && isFirstSurah} sx={buttonStyle}>
              {isFirstPage && !isFirstSurah ? "→ السورة السابقة" : "→ السابقة"}
            </Button>

            <Box>
              <Typography sx={{ color: "#ffd782" }}>صفحة {currentPage}</Typography>
              <Typography variant="body2" sx={{ opacity: 0.6 }}>
                {pageIndex + 1} من {pages.length}
              </Typography>
            </Box>

            {/* بينطفي بس بآخر الناس */}
            <Button onClick={goNext} disabled={isLastPage && isLastSurah} sx={buttonStyle}>
              {isLastPage && !isLastSurah ? "السورة التالية ←" : "التالية ←"}
            </Button>
          </Stack>
        </Box>
      )}
    </Box>
  );
}