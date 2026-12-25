import { useEffect, useRef } from "react"; // لحفظ مراجع القرص والزاوية المتراكمة خارج الريندر
import { Alert, Box, Button, CircularProgress, Typography } from "@mui/material"; // مكونات MUI
import { useQibla } from "../hooks/useQibla"; // زاوية القبلة
import { useCompass } from "../hooks/useCompass"; // اتجاه الموبايل

const GOLD = "#e0b973"; // الذهبي تبع الموقع

// 72 خط على محيط البوصلة، خط كل 5 درجات
const ticks = Array.from({ length: 72 }, (_, i) => i * 5);

// حروف الاتجاهات وزاوية كل واحد
const directions = [
  { label: "شمال", angle: 0 },   // شمال
  { label: "شرق", angle: 90 },  // شرق
  { label: "جنوب", angle: 180 }, // جنوب
  { label: "غرب", angle: 270 }, // غرب
];

export default function Qibla() {
  const { data: qibla, isPending, isError, refetch } = useQibla(); // data منسميها qibla
  const { heading, start } = useCompass(); // الاتجاه ودالة التشغيل

  const discRef = useRef(null); // مرجع عنصر القرص المتحرك داخل SVG
  const rotationRef = useRef(0); // زاوية القرص المتراكمة

  // تحديث الدوران خارج الريندر ومن أقصر طريق لتفادي أخطاء React Compiler/ESLint
  useEffect(() => {
    const target = -(heading ?? 0); // القرص بيلف عكس الموبايل
    const step = ((((target - rotationRef.current) % 360) + 540) % 360) - 180; // الفرق بين -180 و 180
    rotationRef.current += step;

    if (discRef.current) {
      discRef.current.style.transform = `rotate(${rotationRef.current}deg)`;
    }
  }, [heading]);

  if (isPending) { // لسا عم يحمل
    return (
      <Box sx={{ textAlign: "center" }}>
        <CircularProgress sx={{ color: GOLD }} />
        <Typography sx={{ marginTop: 2 }}>عم نحدد موقعك...</Typography>
      </Box>
    );
  }

  if (isError) { // رفض الإذن أو فشل الطلب
    return (
      <Alert severity="error" action={<Button color="inherit" onClick={() => refetch()}>إعادة المحاولة</Button>}>
        تعذر تحديد القبلة. اسمح للموقع بمعرفة مكانك، وتأكد من النت.
      </Alert>
    );
  }

  // كم درجة باقي لحتى تواجه القبلة
  const off = heading === null ? null : Math.abs((((qibla - heading) % 360) + 540) % 360 - 180);
  const aligned = off !== null && off <= 5; // فرق 5 درجات أو أقل يعني تمام
  const accent = aligned ? "#4ade80" : GOLD; // أخضر لما تكون مظبوطة

  return (
    // بطاقة غامقة، مشان البوصلة تبين على كل ألوان الخلفية
    <Box
      sx={{
        maxWidth: 420,
        margin: "0 auto",
        padding: 3,
        borderRadius: 6,
        textAlign: "center",
        backgroundColor: "rgba(0, 0, 0, 0.45)",
        border: `1px solid ${accent}`,
        transition: "border-color 0.3s",
      }}
    >
      <Typography variant="h4" sx={{ fontWeight: "bold", marginBottom: 2 }}>
        اتجاه القبلة
      </Typography>

      {/* SVG: رسم بيكبر ويصغر بدون ما يتشوه */}
      <Box
        component="svg"
        viewBox="0 0 300 300" // مساحة الرسم، ومركزها 150,150
        dir="ltr"
        role="img"
        aria-label={`القبلة على زاوية ${Math.round(qibla)} درجة من الشمال`}
        sx={{ width: "100%", maxWidth: 340, display: "block", margin: "0 auto" }}
      >
        {/* المؤشر الثابت فوق: هاد اتجاه موبايلك */}
        <path d="M150 20 L141 2 L159 2 Z" fill={accent} />

        {/* الإطار الخارجي والوجه الداخلي */}
        <circle cx="150" cy="150" r="128" fill="#15110d" stroke={accent} strokeWidth="5" />
        <circle cx="150" cy="150" r="118" fill="none" stroke={GOLD} strokeOpacity="0.25" />

        {/* القرص المتحرك: كل شي جواه بيلف مع بعض */}
        <g
          ref={discRef}
          style={{
            transform: "rotate(0deg)",
            transformOrigin: "150px 150px",
            transition: "transform 0.2s linear",
          }}
        >
          {/* خطوط الدرجات، وكل 45 درجة خط أطول */}
          {ticks.map((angle) => (
            <line
              key={angle}
              x1="150"
              y1="34"
              x2="150"
              y2={angle % 45 === 0 ? 46 : 39}
              stroke={GOLD}
              strokeWidth={angle % 45 === 0 ? 2.5 : 1}
              strokeOpacity={angle % 45 === 0 ? 1 : 0.45}
              transform={`rotate(${angle} 150 150)`}
            />
          ))}

          {/* حروف الاتجاهات، والشمال بالأحمر */}
          {directions.map((d) => (
            <text
              key={d.label}
              x="150"
              y="68"
              textAnchor="middle"
              fontSize="20"
              fontWeight="bold"
              fill={d.angle === 0 ? "#f87171" : "white"}
              transform={`rotate(${d.angle} 150 150)`}
            >
              {d.label}
            </text>
          ))}

          {/* إبرة القبلة والكعبة، ملفوفين بزاوية القبلة */}
          <g transform={`rotate(${qibla} 150 150)`}>
            <path d="M150 82 L162 150 L150 142 L138 150 Z" fill={accent} /> {/* رأس الإبرة */}
            <path d="M150 210 L158 150 L150 158 L142 150 Z" fill="white" fillOpacity="0.25" /> {/* ذيلها */}

            {/* الكعبة: مربع أسود وشريط ذهبي وباب */}
            <rect x="136" y="48" width="28" height="30" rx="2" fill="#000" stroke={accent} strokeWidth="1.5" />
            <rect x="136" y="55" width="28" height="4" fill={GOLD} />
            <rect x="153" y="65" width="6" height="13" fill={GOLD} />
          </g>
        </g>

        {/* مسمار المركز */}
        <circle cx="150" cy="150" r="9" fill="#15110d" stroke={accent} strokeWidth="3" />
      </Box>

      {/* رقم الزاوية */}
      <Typography variant="h3" dir="ltr" sx={{ fontWeight: "bold", color: accent, marginTop: 1 }}>
        {Math.round(qibla)}°
      </Typography>
      <Typography sx={{ opacity: 0.7 }}>من الشمال باتجاه عقارب الساعة</Typography>

      {heading === null ? ( // ما في قراءة من الحساس
        <>
          <Button
            variant="contained"
            onClick={start}
            sx={{
              marginTop: 2,
              paddingX: 4,
              borderRadius: 10,
              fontWeight: "bold",
              backgroundColor: GOLD,
              color: "#29231c",
              "&:hover": { backgroundColor: "#ffd782" },
            }}
          >
            تشغيل البوصلة
          </Button>
          <Typography variant="body2" sx={{ marginTop: 1, opacity: 0.6 }}>
            البوصلة بتتحرك على الموبايل بس
          </Typography>
        </>
      ) : (
        <Typography variant="h6" sx={{ marginTop: 2, color: accent }}>
          {aligned ? "✓ أنت باتجاه القبلة" : "لف لحتى تصير الكعبة تحت السهم"}
        </Typography>
      )}
    </Box>
  );
}