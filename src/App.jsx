import { useState } from "react";
import { Container } from "@mui/material";
import "./App.css";
import SplashScreen from "./shared/components/SplashScreen";
import WelcomeDialog from "./shared/components/WelcomeDialog";
import SideMenu from "./shared/components/SideMenu";
import { useAppNavigation } from "./shared/hooks/useAppNavigation";
import Qibla from "./features/qibla/components/Qibla";
import PrayerTimesPage from "./features/prayer-times/pages/PrayerTimesPage";
import QuranPage from "./features/quran/pages/QuranPage";
import BookmarksPage from "./features/quran/pages/BookmarksPage";
import JuzPage from "./features/quran/pages/JuzPage";
import TasbihPage from "./features/tasbih/pages/TasbihPage";
import AdhkarPage from "./features/adhkar/pages/AdhkarPage";
function App() {
  // الصفحة المعروضة، وnavigate بتنقلنا وبتتذكر الترتيب
  const [page, navigate] = useAppNavigation("times");
  // هل شاشة البداية لسا ظاهرة؟
  const [showSplash, setShowSplash] = useState(true);

  // لازم يكون هالشرط بعد كل الـ hooks
  if (showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }

  return (
    <div className="app">
      <WelcomeDialog />
      {/* تحت <WelcomeDialog /> */}
      <SideMenu page={page} onSelect={navigate} />

      <Container maxWidth="lg">
        {/* كل شرط بيعرض صفحته */}
        {page === "times" && <PrayerTimesPage />}
        {page === "qibla" && <Qibla />}
        {page === "quran" && <QuranPage />}
        {page === "juz" && <JuzPage />}
        {page === "favorites" && <QuranPage onlyFavorites />}
        {page === "bookmarks" && <BookmarksPage />}
        {page === "adhkar" && <AdhkarPage />}
        {page === "tasbih" && <TasbihPage />}
      </Container>
    </div>
  );
}

export default App;