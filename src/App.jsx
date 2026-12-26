import { useState } from "react";
import { Box, Container } from "@mui/material";
import WelcomeDialog from "./components/WelcomeDialog"; // نافذة التنبيه
import SideMenu from "./components/SideMenu"; // القائمة الجانبية
import Qibla from "./components/Qibla"; // صفحة القبلة
import PrayerTimesPage from "./Pages/PrayerTimesPage";
import QuranPage from "./Pages/QuranPage";
function App() {
  // الصفحة المعروضة: times أو qibla أو quran
  const [page, setPage] = useState("times");

  return (
    // paddingY: 9 مشان زر القائمة ما يغطي المحتوى
    <Box sx={{ minHeight: "100vh", display: "flex", alignItems: "center", paddingY: 9 }}>
      <WelcomeDialog />
      <SideMenu page={page} onSelect={setPage} />

      <Container maxWidth="lg">
        {/* كل شرط بيعرض صفحته */}
        {page === "times" && <PrayerTimesPage />}
        {page === "qibla" && <Qibla />}
        {page === "quran" && <QuranPage />}
      </Container>
    </Box>
  );
}

export default App;