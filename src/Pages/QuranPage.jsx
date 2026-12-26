import { useState } from "react";
import { Alert, Box, Button, ButtonBase, CircularProgress, TextField, Typography } from "@mui/material";
import { useSurahList } from "../hooks/useQuran";
import SurahReader from "../components/SurahReader";

// للبحث بس، والاسم المعروض بيضل مشكّل
const normalize = (text) =>
  text
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
    .replace(/[ٱأإآ]/g, "ا")
    .replace(/[یى]/g, "ي");

export default function QuranPage() {
  const [selected, setSelected] = useState(null); // رقم السورة المفتوحة
  const [startAtEnd, setStartAtEnd] = useState(false); // نفتحها على آخر صفحة؟
  const [search, setSearch] = useState(""); // نص البحث
  const { data: surahs, isPending, isError, refetch } = useSurahList();

  // منفتح سورة، ومنحدد من وين منبلش
  const openSurah = (number, fromEnd = false) => {
    setStartAtEnd(fromEnd);
    setSelected(number);
  };

  // صفحة القراءة
  if (selected) {
    return (
      <SurahReader
        key={selected} // كل سورة بتنعمل من جديد
        number={selected}
        startAtEnd={startAtEnd}
        onBack={() => setSelected(null)} // رجوع للفهرس
        onNext={() => openSurah(selected + 1)} // التالية من أولها
        onPrevious={() => openSurah(selected - 1, true)} // السابقة من آخرها
      />
    );
  }

  // التحميل
  if (isPending) {
    return (
      <Box sx={{ textAlign: "center" }}>
        <CircularProgress />
      </Box>
    );
  }

  // الخطأ
  if (isError) {
    return (
      <Alert severity="error" action={<Button color="inherit" onClick={() => refetch()}>إعادة المحاولة</Button>}>
        تعذر جلب الفهرس
      </Alert>
    );
  }

  // نتيجة البحث
  const filtered = surahs.filter((s) => normalize(s.name).includes(normalize(search)));

  return (
    <Box sx={{ textAlign: "center" }}>
      <Typography variant="h4" sx={{ fontWeight: "bold", marginBottom: 2 }}>
        القرآن الكريم
      </Typography>

      {/* مربع البحث */}
      <TextField
        placeholder="ابحث عن سورة..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        sx={{
          width: "100%",
          maxWidth: 400,
          marginBottom: 3,
          "& .MuiInputBase-root": { color: "white", backgroundColor: "rgba(0,0,0,0.4)", borderRadius: 10 },
        }}
      />

      {/* شبكة السور */}
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "repeat(2, 1fr)", md: "repeat(4, 1fr)" }, gap: 2 }}>
        {filtered.map((surah) => (
          <ButtonBase
            key={surah.number}
            onClick={() => openSurah(surah.number)} // من الفهرس منبلش من الأول
            sx={{
              display: "block",
              padding: 2,
              borderRadius: 4,
              border: "1px solid rgba(224,185,115,0.4)",
              backgroundColor: "rgba(0,0,0,0.35)",
              transition: "0.3s",
              "&:hover": { borderColor: "#ffd782", transform: "translateY(-5px)" },
            }}
          >
            <Typography sx={{ color: "#e0b973" }}>{surah.number}</Typography>
            <Typography variant="h6" sx={{ fontFamily: "'Amiri Quran', serif" }}>
              {surah.name}
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.7 }}>
              {surah.revelationType === "Meccan" ? "مكية" : "مدنية"} • عدد الآيات: {surah.numberOfAyahs}
            </Typography>
          </ButtonBase>
        ))}
      </Box>
    </Box>
  );
}