import { useEffect, useState } from "react";
import { formatTime } from "../../../shared/utils/formatTime"; // نفس صيغة الكروت
import "./SkyArc.css"; // تنسيق الدائرة

const CENTER = 300; // مركز الدائرة أفقياً
const MIDDLE = 270; // مركزها عمودياً
const RADIUS = 170; // نصف القطر

// الأوقات يلي على الدائرة
const marks = [
  ["الفجر", "Fajr"],
  ["الشروق", "Sunrise"],
  ["الظهر", "Dhuhr"],
  ["العصر", "Asr"],
  ["المغرب", "Maghrib"],
  ["العشاء", "Isha"],
];

// "17:45" أو "17:45:30" لدقايق من نص الليل
const toMinutes = (time) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};

// مكان نقطة حسب الزاوية: 0 فوق، ومع عقارب الساعة
const pointAt = (angle, radius = RADIUS) => {
  const rad = (angle * Math.PI) / 180;
  return {
    x: CENTER + radius * Math.sin(rad),
    y: MIDDLE - radius * Math.cos(rad),
  };
};

// رسم قوس من زاوية لزاوية
const arc = (from, to) => {
  const sweep = (to - from + 360) % 360; // طول القوس بالدرجات
  const a = pointAt(from);
  const b = pointAt(to);
  return `M ${a.x} ${a.y} A ${RADIUS} ${RADIUS} 0 ${sweep > 180 ? 1 : 0} 1 ${b.x} ${b.y}`;
};

export default function SkyArc({ timings, timezone }) {
  const [now, setNow] = useState(new Date());

  // منحدّث كل ثانية، مشان تضل الساعة متطابقة مع الهيدر
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000); // 1000 ميلي ثانية = ثانية
    return () => clearInterval(id); // منوقف المؤقت لما ينشال المكون
  }, []);

  if (!timings) return null; // لسا ما وصلت الأوقات

  // الساعة هلأ بتوقيت المدينة
  const clock = now.toLocaleTimeString("en-GB", { timeZone: timezone });
  const current = toMinutes(clock);

  // كل 1440 دقيقة (يوم) = 360 درجة، والظهر فوق
  const noon = toMinutes(timings.Dhuhr);
  const angleOf = (minutes) => ((minutes - noon) / 1440) * 360;

  const sunrise = toMinutes(timings.Sunrise);
  const sunset = toMinutes(timings.Maghrib);
  const isDay = current >= sunrise && current < sunset; // نهار ولا ليل؟
  const body = pointAt(angleOf(current)); // مكان الشمس أو القمر

  return (
    <div className="sky">
      <svg viewBox="0 0 600 540" className="sky__svg">
        {/* النهار ذهبي، والليل أزرق */}
        <path d={arc(angleOf(sunrise), angleOf(sunset))} className="sky__day" />
        <path
          d={arc(angleOf(sunset), angleOf(sunrise))}
          className="sky__night"
        />

        {/* نقطة واسم ووقت لكل صلاة */}
        {marks.map(([label, key]) => {
          const angle = angleOf(toMinutes(timings[key]));
          const dot = pointAt(angle); // النقطة على الدائرة
          const text = pointAt(angle, RADIUS + 50); // الكتابة براتها
          return (
            <g key={key}>
              <circle cx={dot.x} cy={dot.y} r="7" className="sky__dot" />
              <text
                x={text.x}
                y={text.y - 6}
                textAnchor="middle"
                className="sky__label"
              >
                {label}
              </text>
              <text
                x={text.x}
                y={text.y + 18}
                textAnchor="middle"
                className="sky__time"
              >
                {formatTime(timings[key])}
              </text>
            </g>
          );
        })}

        {/* الساعة هلأ بنص الدائرة */}
        <text
          x={CENTER}
          y={MIDDLE - 14}
          textAnchor="middle"
          className="sky__label"
        >
          الساعة هلأ
        </text>
        <text
          x={CENTER}
          y={MIDDLE + 28}
          textAnchor="middle"
          className="sky__clock"
        >
          {formatTime(clock)}
        </text>

        {/* الشمس أو القمر */}
        <text
          x={body.x}
          y={body.y}
          textAnchor="middle"
          dominantBaseline="central"
          className="sky__body"
        >
          {isDay ? "☀️" : "🌙"}
        </text>
      </svg>
    </div>
  );
}
