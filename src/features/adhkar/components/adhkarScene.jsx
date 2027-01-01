// السبحة: خط متقطع على شكل دائرة بيبين حبات
const Beads = ({ x, y }) => (
  <circle className="scene__beads" cx={x} cy={y} r="9" fill="none" stroke="#ffd873"
    strokeWidth="4" strokeLinecap="round" strokeDasharray="0.1 7" />
);

// مشهد النوم: تخت وشخص ساند ضهرو وعم يسبّح
const Bed = () => (
  <svg viewBox="0 0 360 160">
    {/* خشب التخت والفرشة والمخدة */}
    <rect x="45" y="60" width="16" height="92" rx="7" fill="#6b4a3a" />
    <rect x="55" y="118" width="255" height="20" rx="8" fill="#e8ecff" />
    <rect x="50" y="136" width="264" height="12" rx="4" fill="#6b4a3a" />
    <rect x="62" y="86" width="34" height="34" rx="12" fill="#fff" />

    {/* الجسم والراس والطاقية */}
    <path d="M85 122Q82 78 108 76Q132 78 136 122Z" fill="#7d8fd9" />
    <circle cx="109" cy="62" r="15" fill="#d9a67e" />
    <path d="M94 59Q96 44 110 45Q124 46 124 58Z" fill="#fff" />

    {/* الغطا */}
    <path d="M105 120Q140 96 190 106Q250 104 308 114V140H105Z" fill="#46579e" />

    {/* الإيد والسبحة */}
    <path d="M108 88Q118 112 148 100" fill="none" stroke="#7d8fd9" strokeWidth="11" strokeLinecap="round" />
    <circle cx="150" cy="99" r="6" fill="#d9a67e" />
    <Beads x={154} y={108} />

    {/* الطاولة والضو */}
    <rect x="322" y="122" width="30" height="28" rx="3" fill="#6b4a3a" />
    <circle className="scene__lamp" cx="337" cy="104" r="22" fill="#ffd87340" />
    <path d="M327 110l5-18h10l5 18Z" fill="#ffd873" />
    <rect x="335" y="110" width="4" height="12" fill="#ffd873" />

  </svg>
);

// مشهد الصلاة: سجادة وشخص قاعد عليها
const Prayer = () => (
  <svg viewBox="0 0 360 160">
    {/* السجادة والمحراب */}
    <path d="M105 82H255L300 156H60Z" fill="#1f7a63" stroke="#ffd873" strokeWidth="4" />
    <path d="M127 150L140 108Q180 72 220 108L233 150" fill="none" stroke="#ffd873" strokeWidth="2.5" />

    {/* الشخص من ورا */}
    <ellipse cx="180" cy="141" rx="45" ry="13" fill="#e9e2d0" />
    <path d="M148 140Q148 82 180 80Q212 82 212 140Z" fill="#f7f3e8" />
    <circle cx="180" cy="66" r="17" fill="#d9a67e" />
    <path d="M163 66Q163 46 180 46Q197 46 197 66Q180 58 163 66Z" fill="#fff" />

    <Beads x={245} y={138} />
  </svg>
);

export default function AdhkarScene({ theme }) {
  // الصبح والمسا ما إلهم رسمة تحت، خلفيتهم من الـ CSS
  if (theme !== "sleep" && theme !== "prayer") return null;

  return (
    <div className="dhikr__scene" aria-hidden="true">
      {theme === "sleep" ? <Bed /> : <Prayer />}
    </div>
  );
}