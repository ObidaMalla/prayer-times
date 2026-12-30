import { useState, useEffect } from "react";
import { formatTime } from "../../../shared/utils/formatTime";// منحول الوقت لثواني مشان يسهل الطرح: "01:00" تصير 3600
function toSeconds(time) {
  const [h, m, s = 0] = time.split(":").map(Number);
  return h * 3600 + m * 60 + s;
}

export function useCountdown(prayers, timings, timezone) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    // منحدّث الوقت كل ثانية، متل Timer.periodic
    const id = setInterval(() => setNow(new Date()), 1000);
    // متل dispose: منوقف المؤقت لما ينشال المكون
    return () => clearInterval(id);
  }, []);

  // الساعة هلأ بتوقيت المدينة، مو بتوقيت جهازك
  const nowSeconds = toSeconds(
    now.toLocaleTimeString("en-GB", { timeZone: timezone })
  );

  // آخر وقت مرق، وإذا ما مرق شي (قبل الفجر) فنحنا لسا بالعشاء
  const passed = timings
    ? prayers.filter((p) => toSeconds(timings[p.key]) <= nowSeconds)
    : [];
  const current = passed.at(-1) ?? prayers.at(-1);
  // فترة اليوم للخلفية، ومنها الشروق
  const period = timings ? current.key : null;

  // منكتب الفترة على body: <body data-period="Asr">
  // لازم يكون قبل أي return، لأنه hook
  useEffect(() => {
    if (period) document.body.dataset.period = period;
  }, [period]);

  // التاريخ والساعة هلأ بالعربي، بتوقيت المدينة
  // منرجع التاريخ والساعة كل واحد لحال
  const today = {
    // ar-EG بتعطي أسماء الشهور: يناير، فبراير، ... ديسمبر
    date: now.toLocaleDateString("ar-EG-u-nu-latn", {
      timeZone: timezone, // توقيت المدينة
      weekday: "long", // اسم اليوم
      day: "numeric",
      month: "long",
      year: "numeric",
    }),

    // en-US مشان تطلع AM/PM متل الكروت
   time: formatTime(
    now.toLocaleTimeString("en-GB", {
      timeZone: timezone,
      hour: "2-digit",
      minute: "2-digit",
    })
  ),
  };

  // البيانات لسا ما وصلت
  if (!timings) {
    return { today, nextName: "...", countdown: "--:--:--", currentKey: null };
  }

  // أول صلاة وقتها بعد هلأ، وإذا خلصوا كلهم (بعد العشاء) فالجاية الفجر
  const next =
    prayers.find((p) => toSeconds(timings[p.key]) > nowSeconds) ?? prayers[0];

  // بعد الشروق ما في صلاة مفروضة لحتى الظهر
  const currentKey = current.key === "Sunrise" ? null : current.key;

  let diff = toSeconds(timings[next.key]) - nowSeconds;
  // سالب يعني الصلاة بكرا، فمنضيف يوم كامل
  if (diff < 0) diff += 24 * 3600;

  const hours = Math.floor(diff / 3600);
  const minutes = Math.floor((diff % 3600) / 60);
  const seconds = diff % 60;

  // padStart بيخلي 5 تصير 05
  const countdown = [hours, minutes, seconds]
    .map((n) => String(n).padStart(2, "0"))
    .join(" : ");

  return { today, nextName: next.name, countdown, currentKey };
}