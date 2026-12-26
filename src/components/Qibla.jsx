import { Alert, Button, CircularProgress } from "@mui/material";
import { useQibla } from "../hooks/useQibla"; // زاوية القبلة
import { useCompass } from "../hooks/useCompass"; // اتجاه الموبايل
import "./Qibla.css";

// 72 خط على محيط البوصلة، خط كل 5 درجات
const ticks = Array.from({ length: 72 }, (_, i) => i * 5);

// حروف الاتجاهات وزاوية كل واحد
const directions = [
  { label: "شمال", angle: 0 }, // شمال
  { label: "شرق", angle: 90 }, // شرق
  { label: "جنوب", angle: 180 }, // جنوب
  { label: "غرب", angle: 270 }, // غرب
];

export default function Qibla() {
  const { data: qibla, isPending, isError, refetch } = useQibla();
  const { heading, rotation, start } = useCompass(); // الاتجاه، زاوية القرص، والتشغيل

  if (isPending) {
    // لسا عم يحمل
    return (
      <div className="qibla">
        <CircularProgress />
        <p>عم نحدد موقعك...</p>
      </div>
    );
  }

  if (isError) {
    // رفض الإذن أو فشل الطلب
    return (
      <Alert
        severity="error"
        action={
          <Button color="inherit" onClick={() => refetch()}>
            إعادة المحاولة
          </Button>
        }
      >
        تعذر تحديد القبلة. اسمح للموقع بمعرفة مكانك، وتأكد من النت.
      </Alert>
    );
  }

  // كم درجة باقي لحتى تواجه القبلة
  const off =
    heading === null
      ? null
      : Math.abs(((((qibla - heading) % 360) + 540) % 360) - 180);
  const aligned = off !== null && off <= 5; // 5 درجات أو أقل يعني تمام

  return (
    <div className={`qibla ${aligned ? "qibla--aligned" : ""}`}>
      <h2>اتجاه القبلة</h2>

      <svg
        viewBox="0 0 300 300"
        dir="ltr"
        role="img"
        aria-label={`القبلة على زاوية ${Math.round(qibla)} درجة`}
      >
        {/* المؤشر الثابت: اتجاه موبايلك */}
        <path d="M150 20 L141 2 L159 2 Z" className="qibla__accent" />
        <circle cx="150" cy="150" r="128" className="qibla__face" />

        {/* القرص المتحرك */}
        <g
          className="qibla__dial"
          style={{ transform: `rotate(${rotation}deg)` }}
        >
          {ticks.map((angle) => (
            <line
              key={angle}
              x1="150"
              y1="34"
              x2="150"
              y2={angle % 45 === 0 ? 46 : 39} // كل 45 درجة خط أطول
              className="qibla__tick"
              transform={`rotate(${angle} 150 150)`}
            />
          ))}

          {directions.map((d) => (
            <text
              key={d.label}
              x="150"
              y="68"
              textAnchor="middle"
              className="qibla__letter"
              transform={`rotate(${d.angle} 150 150)`}
            >
              {d.label}
            </text>
          ))}

          {/* الإبرة والكعبة، ملفوفين بزاوية القبلة */}
          <g transform={`rotate(${qibla} 150 150)`}>
            <path
              d="M150 82 L162 150 L150 142 L138 150 Z"
              className="qibla__accent"
            />
            <rect
              x="136"
              y="48"
              width="28"
              height="30"
              rx="2"
              className="qibla__kaaba"
            />
            <rect
              x="136"
              y="55"
              width="28"
              height="4"
              className="qibla__gold"
            />
            <rect
              x="153"
              y="65"
              width="6"
              height="13"
              className="qibla__gold"
            />
          </g>
        </g>
        <circle cx="150" cy="150" r="9" className="qibla__face" />
      </svg>

      <div className="qibla__degree" dir="ltr">
        {Math.round(qibla)}°
      </div>
      <p>من الشمال باتجاه عقارب الساعة</p>

      {heading === null ? ( // ما في قراءة من الحساس
        <>
          <button className="qibla__button" onClick={start}>
            تشغيل البوصلة
          </button>
          <p>البوصلة بتتحرك على الموبايل بس</p>
        </>
      ) : (
        <p>
          {aligned ? "✓ أنت باتجاه القبلة" : "لف لحتى تصير الكعبة تحت السهم"}
        </p>
      )}
    </div>
  );
}
