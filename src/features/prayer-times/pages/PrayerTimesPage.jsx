import { Alert, Button, LinearProgress } from "@mui/material";
import Header from "../../../shared/components/Header";
import LocationSelect from "../components/LocationSelect"; // اختيار المكان
import PrayerGrid from "../components/PrayerGrid"; // الكروت
import { useSelectedLocation } from "../hooks/useSelectedLocation"; // المكان
import { usePrayerTimes } from "../hooks/usePrayerTimes"; // جلب الأوقات
import { useCountdown } from "../hooks/useCountdown"; // العداد
import { prayers } from "../data/prayers"; // قائمة الصلوات
import SkyArc from "../components/SkyArc"; // ⭐ فوق مع الاستيرادات
import "./PrayerTimesPage.css"; // ⭐
export default function PrayerTimesPage() {
  // المكان المختار ودوال تغييره
  const {
    countryCode,
    governorateCode,
    governorates,
    cityName,
    location,
    changeCountry,
    changeGovernorate,
  } = useSelectedLocation();

  // الأوقات حسب الإحداثيات
  const { data, isPending, isError, refetch } = usePrayerTimes(
    location.latitude,
    location.longitude,
  );

  // التاريخ والعداد والصلاة الحالية
  const { today, nextName, countdown, currentKey } = useCountdown(
    prayers,
    data?.timings,
    data?.meta.timezone,
  );

  // التاريخ الهجري كنص، وفاضي لحتى يوصل الرد
  const hijri = data?.date.hijri;
  const hijriDate = hijri
    ? `${hijri.day} ${hijri.month.ar} ${hijri.year} هـ`
    : "";

  return (
    <>
      <Header
        cityName={cityName}
        today={today}
        nextName={nextName}
        countdown={countdown}
        hijriDate={hijriDate}
      >
        {/* هاد بيوصل للهيدر كـ children */}
        <LocationSelect
          countryCode={countryCode}
          governorateCode={governorateCode}
          governorates={governorates}
          onCountryChange={changeCountry}
          onGovernorateChange={changeGovernorate}
        />
      </Header>

      {/* خط التحميل */}
      {isPending && <LinearProgress sx={{ marginTop: 2 }} />}

      {/* رسالة الخطأ مع زر الإعادة */}
      {isError && (
        <Alert
          severity="error"
          sx={{ marginTop: 2 }}
          action={
            <Button color="inherit" onClick={() => refetch()}>
              إعادة المحاولة
            </Button>
          }
        >
          تعذر جلب أوقات الصلاة
        </Alert>
      )}
      <SkyArc timings={data?.timings} timezone={data?.meta.timezone} />
      <PrayerGrid timings={data?.timings} currentKey={currentKey} />
    </>
  );
}
