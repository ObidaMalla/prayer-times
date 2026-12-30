import PrayerCard from "./PrayerCard"; // كرت الصلاة
import { prayers } from "../data/prayers"; // قائمة الصلوات
import { formatTime } from "../../../shared/utils/formatTime"; // صيغة 12 ساعة
import "./PrayerGrid.css";

// timings: الأوقات من الـ API، currentKey: الصلاة الحالية
export default function PrayerGrid({ timings, currentKey }) {
  return (
    <div className="prayer-grid">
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
    </div>
  );
}
