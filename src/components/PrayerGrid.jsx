import { Box } from "@mui/material";
import PrayerCard from "./PrayerCard";

import { prayers } from "../data/prayers"; 

import { formatTime } from "../utils/formatTime"; 


// timings: الأوقات من الـ API، currentKey: الصلاة الحالية
export default function PrayerGrid({ timings, currentKey }) {
  return (
    // موبايل: عمود، تابلت: 3، شاشة كبيرة: 6
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)", md: "repeat(6, 1fr)" },
        gap: 2, // المسافة بين الكروت
        marginTop: 6, // فراغ مشان الكرت البارز
      }}
    >
      {/* كرت لكل صلاة */}
      {prayers.map((prayer) => (
        <PrayerCard
          key={prayer.key} // معرّف فريد
          name={prayer.name}
          time={timings ? formatTime(timings[prayer.key]) : "--:--"} // لحتى يوصل الرد
          image={prayer.image}
          color={prayer.color}
          isNow={prayer.key === currentKey} // هل هي الحالية؟
        />
      ))}
    </Box>
  );
}