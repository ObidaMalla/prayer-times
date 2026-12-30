import { useState } from "react";
import { Container } from "@mui/material";
import "./App.css";
import WelcomeDialog from "./shared/components/WelcomeDialog";
import SideMenu from "./shared/components/SideMenu";
import Qibla from "./features/qibla/components/Qibla";
import PrayerTimesPage from "./features/prayer-times/pages/PrayerTimesPage";
import QuranPage from "./features/quran/pages/QuranPage";
import BookmarksPage from "./features/quran/pages/BookmarksPage";
import JuzPage from "./features/quran/pages/JuzPage";
import TasbihPage from "./features/tasbih/pages/TasbihPage";
function App() {
  // الصفحة المعروضة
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
        {page === "juz" && <JuzPage />}
        {page === "favorites" && <QuranPage onlyFavorites />}
        {page === "bookmarks" && <BookmarksPage />}
        {page === "tasbih" && <TasbihPage />}
      </Container>
    </div>
  );
}

export default App;
