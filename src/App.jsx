import { useState } from "react";
import { Container } from "@mui/material";
import WelcomeDialog from "./components/WelcomeDialog"; // نافذة التنبيه
import SideMenu from "./components/SideMenu"; // القائمة الجانبية
import Qibla from "./components/Qibla"; // صفحة القبلة
import PrayerTimesPage from "./pages/PrayerTimesPage"; // صفحة الأوقات
import QuranPage from "./pages/QuranPage"; // صفحة القرآن
import "./App.css";
import FavoritesPage from "./pages/FavoritesPage"; // صفحة المفضلة
function App() {
  // الصفحة المعروضة: times أو qibla أو quran
  const [page, setPage] = useState("times");

  return (
    <div className="app">
      <WelcomeDialog />
      <SideMenu page={page} onSelect={setPage} />

      <Container maxWidth="lg">
        {/* كل شرط بيعرض صفحته */}
        {page === "times" && <PrayerTimesPage />}
        {page === "qibla" && <Qibla />}
        {page === "quran" && <QuranPage />}
        {page === "favorites" && <FavoritesPage />}
      </Container>
    </div>
  );
}

export default App;
