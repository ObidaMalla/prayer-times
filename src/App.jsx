import { Container } from "@mui/material";
import "./App.css";
import WelcomeDialog from "./shared/components/WelcomeDialog";
import SideMenu from "./shared/components/SideMenu";
import { useAppNavigation } from "./shared/hooks/useAppNavigation";
import Qibla from "./features/qibla/components/Qibla";
import PrayerTimesPage from "./features/prayer-times/pages/PrayerTimesPage";
import QuranPage from "./features/quran/pages/QuranPage";
import BookmarksPage from "./features/quran/pages/BookmarksPage";
import JuzPage from "./features/quran/pages/JuzPage";
import TasbihPage from "./features/tasbih/pages/TasbihPage";
// مع الاستيرادات
import ExitDialog from "./shared/components/ExitDialog";
function App() {
  // الصفحة المعروضة، وnavigate بتنقلنا وبتتذكر الترتيب
 const [page, navigate, exit] = useAppNavigation("times");
  return (
    <div className="app">
      <WelcomeDialog />
      {/* تحت <WelcomeDialog /> */}
<ExitDialog {...exit} />
      <SideMenu page={page} onSelect={navigate} />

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