import { useState } from "react";  
import Header from "./components/Header";  
import PrayerCard from "./components/PrayerCard"; 
import LocationSelect from "./components/LocationSelect"; // اختيار المكان
import WelcomeDialog from "./components/WelcomeDialog"; 
import SideMenu from "./components/SideMenu";  
import Qibla from "./components/Qibla"; // صفحة القبلة
import { usePrayerTimes } from "./hooks/usePrayerTimes"; // جلب الأوقات
import { useCountdown } from "./hooks/useCountdown"; // العداد
import { useLocalStorage } from "./hooks/useLocalStorage";  
import { formatTime } from "./utils/formatTime"; //  
import { getGovernorates } from "./data/locations"; // المحافظات
import { Alert, Box, Button, Container, LinearProgress } from "@mui/material";  

const prayers = [ // name للعرض، key اسمه بالـ API، ثم الصورة واللون
  { name: "الفجر", key: "Fajr", image: "/fajr.png", color: "#3949ab" },
  { name: "الشروق", key: "Sunrise", image: "/Sunrise.png", color: "#d35400" },
  { name: "الظهر", key: "Dhuhr", image: "/dhuhr.png", color: "#9a7209" },
  { name: "العصر", key: "Asr", image: "/asr.png", color: "#a0522d" },
  { name: "المغرب", key: "Maghrib", image: "/maghrib.png", color: "#8e3b6e" },
  { name: "العشاء", key: "Isha", image: "/isha.png", color: "#1f2a56" },
];

const MAKKAH = { latitude: 21.3891, longitude: 39.8579 }; // الموقع الافتراضي

function App() { // المكون الرئيسي
  const [page, setPage] = useState("times"); // الصفحة المعروضة
  const [countryCode, setCountryCode] = useLocalStorage("countryCode", ""); // الدولة المحفوظة
  const [governorateCode, setGovernorateCode] = useLocalStorage("governorateCode", ""); // المحافظة المحفوظة

  const governorates = countryCode ? getGovernorates(countryCode) : []; // محافظات الدولة، أو قائمة فاضية
  const governorate = governorates.find((g) => g.code === governorateCode); // المحافظة المختارة
  const location = governorate ?? MAKKAH; // إذا ما في فمكة

  const { data, isPending, isError, refetch } = usePrayerTimes( // الرد وحالاته
    location.latitude, // خط العرض
    location.longitude // خط الطول
  );

  const { today, nextName, countdown, currentKey } = useCountdown( // التاريخ والعداد والصلاة الحالية
    prayers, // قائمة الصلوات
    data?.timings, // الأوقات، ?. لأنها ممكن لسا ما وصلت
    data?.meta.timezone // توقيت المكان
  );

  const hijri = data?.date.hijri; // التاريخ الهجري
  const hijriDate = hijri ? `${hijri.day} ${hijri.month.ar} ${hijri.year} هـ` : ""; // منركبه كنص

  return (
    <Box sx={{ minHeight: "100vh", display: "flex", alignItems: "center", paddingY: 9 }}> {/* توسيط عمودي وفراغ للزر */}
      <WelcomeDialog /> {/* التنبيه */}
      <SideMenu page={page} onSelect={setPage} /> {/* القائمة */}

      <Container maxWidth="lg"> {/* أقصى عرض للمحتوى */}
        {page === "qibla" ? ( // إذا اختار القبلة
          <Qibla />
        ) : ( // وإلا الأوقات
          <>
            <Header
              cityName={governorate?.name ?? "مكة المكرمة"} // اسم المكان
              today={today} // التاريخ والساعة
              nextName={nextName} // الصلاة الجاية
              countdown={countdown} // الوقت المتبقي
              hijriDate={hijriDate} // الهجري
            >
              <LocationSelect // بيوصل للهيدر كـ children
                countryCode={countryCode} // الدولة المختارة
                governorateCode={governorateCode} // المحافظة المختارة
                governorates={governorates} // خيارات المحافظات
                onCountryChange={(code) => { // عند تغيير الدولة
                  setCountryCode(code); // منحفظها
                  setGovernorateCode(""); // ومنفضي المحافظة
                }}
                onGovernorateChange={setGovernorateCode} // عند تغيير المحافظة
              />
            </Header>

            {isPending && <LinearProgress sx={{ marginTop: 2 }} />} {/* خط التحميل */}
            {isError && ( // إذا فشل الطلب
              <Alert
                severity="error" // أحمر
                sx={{ marginTop: 2 }} // فراغ فوق
                action={<Button color="inherit" onClick={() => refetch()}>إعادة المحاولة</Button>} // زر الإعادة
              >
                تعذر جلب أوقات الصلاة
              </Alert>
            )}

            <Box // شبكة الكروت
              sx={{
                display: "grid", // تخطيط شبكي
                gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)", md: "repeat(6, 1fr)" }, // عمود، 3، أو 6
                gap: 2, // المسافة بين الكروت
                marginTop: 6, // فراغ للكرت البارز
              }}
            >
              {prayers.map((prayer) => ( // كرت لكل صلاة
                <PrayerCard
                  key={prayer.key} // معرّف فريد
                  name={prayer.name} // الاسم
                  time={data ? formatTime(data.timings[prayer.key]) : "--:--"} // الوقت أو شحطات
                  image={prayer.image} // الصورة
                  color={prayer.color} // اللون
                  isNow={prayer.key === currentKey} // هل هي الصلاة الحالية؟
                />
              ))}
            </Box>
          </>
        )}
      </Container>
    </Box>
  );
}

export default App; // مشان main.jsx يستورده