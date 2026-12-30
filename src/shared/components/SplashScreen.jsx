import { memo, useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "./SplashScreen.css";

const LOAD = 8;  // مدة خط التحميل (ثانية)
const END = 20;  // انتقال تلقائي بعد التسليم

// hip(x,y), shoulder, head, knee, ankle, elbow, hand
const STAND  = [0,-122, -2,-186, -4,-214, -3,-62, 0,-7, 3,-150, -2,-114, -10];
const TAKBIR = [0,-122, -2,-186, -4,-214, -3,-62, 0,-7, -20,-160, -18,-196, 0];
const FOLD   = [0,-122, -2,-186, -5,-213, -3,-62, 0,-7, 8,-150, -20,-150, -18];
const RUKU   = [10,-119, -54,-124, -82,-127, 3,-61, 0,-7, -30,-96, -5,-68, -80];
const KNEEL  = [10,-68, -14,-130, -20,-158, -30,-10, 28,-9, -16,-94, -30,-60, -35];
const SUJUD  = [4,-62, -52,-36, -78,-16, -26,-11, 30,-22, -38,-16, -66,-6, -120];
const SIT    = [22,-32, 14,-96, 11,-124, -36,-13, 28,-9, -2,-62, -28,-24, -15];

// [وقت الوصول، الوضعية]
const KEYS = [
  [3.5,STAND], [4.2,TAKBIR], [4.7,TAKBIR], [5.4,FOLD], [6.8,FOLD], [7.5,RUKU], [8.4,RUKU],
  [9.2,STAND], [9.8,STAND], [10.6,KNEEL], [11.4,SUJUD], [12.4,SUJUD], [13.2,SIT], [13.8,SIT],
  [14.6,SUJUD], [15.6,SUJUD], [16.5,SIT], [20,SIT],
];

const ease = (k) => k * k * (3 - 2 * k);

function poseAt(t) {
  const i = KEYS.findIndex(([time]) => time > t);
  if (i === 0) return STAND;
  if (i < 0) return SIT;
  const [t0, a] = KEYS[i - 1];
  const [t1, b] = KEYS[i];
  const k = ease((t - t0) / (t1 - t0));
  return a.map((v, j) => v + (b[j] - v) * k);
}

// التسليم: الرجل متجه لليسار ونحن نرى جانبه الأيسر،
// فيمينه بعيد عنا (سالب) ويساره نحونا (موجب). اليمين أولاً
const turnAt = (t) =>
  t > 17.2 && t < 18.2 ? -Math.sin((t - 17.2) * Math.PI) :
  t > 18.4 && t < 19.4 ? Math.sin((t - 18.4) * Math.PI) : 0;

// شكل انسيابي بين نقطتين بعرضين مختلفين
const Taper = ({ a, b, r1, r2, c, e = 0 }) => {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len;
  return (
    <g fill={c} stroke={c} strokeWidth={e} strokeLinejoin="round">
      <path d={`M${a[0] + nx * r1} ${a[1] + ny * r1}L${b[0] + nx * r2} ${b[1] + ny * r2}L${b[0] - nx * r2} ${b[1] - ny * r2}L${a[0] - nx * r1} ${a[1] - ny * r1}Z`} />
      <circle cx={a[0]} cy={a[1]} r={r1} />
      <circle cx={b[0]} cy={b[1]} r={r2} />
    </g>
  );
};

function Head({ turn }) {
  const front = turn > 0.45, back = turn < -0.45;
  return (
    <g>
      {front || back ? (
        <g>
          <ellipse rx="14" ry="17" fill={back ? "#2e211a" : "url(#skin)"} />
          {front && <path d="M-15 4Q-18 -15 0 -16Q18 -15 15 4L11 -8Q0 -12 -11 -8Z" fill="#2e211a" />}
          {front && (
            <g>
              <path d="M-13 3Q-12 25 0 25Q12 25 13 3Q7 13 0 9Q-7 13 -13 3Z" fill="#2e211a" />
              <path d="M-9 -5h6M3 -5h6M0 -2v7" stroke="#3a281e" strokeWidth="1.8" fill="none" strokeLinecap="round" />
            </g>
          )}
        </g>
      ) : (
        <g>
          <path d="M-12 -10Q-15 -3 -19 3Q-17 6 -14 6L-13 12Q-6 19 6 15Q16 6 14 -8Q4 -19 -12 -10Z" fill="url(#skin)" />
          <path d="M-14 7Q-15 24 -3 23Q8 20 8 4Q2 13 -5 10Q-9 6 -14 7Z" fill="#2e211a" />
          <path d="M-12 -5q4 -2 8 0" stroke="#3a281e" strokeWidth="2" fill="none" />
          <circle cx="-9" cy="-1" r="1.6" fill="#2e211a" />
          <path d="M2 -15Q21 -11 16 7Q13 15 6 15Q11 5 3 4Q-2 -5 -6 -9Z" fill="#2e211a" />
          <ellipse cx="5" cy="0" rx="3.5" ry="5" fill="#b77c59" />
        </g>
      )}
      <path d="M-12 -13Q-10 -28 3 -28Q18 -26 16 -10Q3 -18 -12 -13Z" fill="#fff" stroke="#c9c1ad" />
    </g>
  );
}

function Man({ t }) {
  const walking = t < 3.5;
  const [hx, hy, sx, sy, fx, fy, kx, ky, ax, ay, ex, ey, mx, my, tilt] = poseAt(t);
  const dx = walking ? 200 * (1 - t / 3.5) : 0;
  const w = t * 6;
  const amp = walking ? Math.min(1, (3.5 - t) * 2) : 0;
  const hip = [hx, hy], sh = [sx, sy + 5];

  const leg = (s) => {
    const x = ax - s * 15 * Math.sin(w) * amp + s * 3; // القدم المرفوعة تتقدم لليسار
    const y = ay - Math.max(0, s * Math.cos(w)) * 10 * amp;
    const knee = walking ? [(hx + x) / 2 - 6 * amp, (hy + y) / 2] : [kx + s * 3, ky];
    // طرف الثوب ينتهي قبل الكاحل حتى تظهر القدم
    const len = Math.hypot(knee[0] - x, knee[1] - y) || 1;
    const hem = [x + (knee[0] - x) * 14 / len, y + (knee[1] - y) * 14 / len];
    return { knee, ankle: [x, y], hem };
  };
  const far = leg(-1), near = leg(1);
  // 0 = القدم مبسوطة، 1 = منتصبة على الأصابع (السجود)
  const tuck = walking ? 0 : Math.min(1, Math.max(0, (-9 - ay) / 13));

  const thobe = (c, e) => (
    <g>
      <path d={`M${hip}L${far.knee}L${far.hem}L${near.hem}L${near.knee}Z`}
        fill={c} stroke={c} strokeWidth={14 + e} strokeLinejoin="round" />
      {[far, near].map((l, i) => (
        <g key={i}>
          <Taper a={hip} b={l.knee} r1={18} r2={13} c={c} e={e} />
          <Taper a={l.knee} b={l.hem} r1={13} r2={11} c={c} e={e} />
        </g>
      ))}
      <Taper a={hip} b={sh} r1={18} r2={20} c={c} e={e} />
    </g>
  );
  const arm = () => {
    const swing = -20 * Math.sin(w) * amp;
    const elbow = [ex + swing / 2, ey], hand = [mx + swing, my];
    const sleeve = (c, e) => (
      <g>
        <Taper a={sh} b={elbow} r1={11} r2={8} c={c} e={e} />
        <Taper a={elbow} b={hand} r1={8} r2={6} c={c} e={e} />
      </g>
    );
    return (
      <g>
        {sleeve("#b9b19d", 3)}
        {sleeve("#fbf9f3", 0)}
      </g>
    );
  };

  return (
    <g transform={`translate(${250 + dx} 652)`}>
      <ellipse cx={hx / 2 - 10} cy="3" rx="55" ry="7" fill="#000" opacity=".25" />
      {thobe("#b4ab96", 3)}
      {thobe("#f3efe4", 0)}
      {[far, near].map((l, i) => {
        const skin = i ? "#c08763" : "#a36e4f";
        return (
          <g key={i}>
            <path transform={`translate(${l.ankle}) rotate(${-60 * tuck}) scale(1.25)`} fill={skin} stroke="#6e4630" strokeWidth="1"
              d="M5 -4Q10 4 3 5H-15Q-18 0 -9 -1L-4 -5Z" />
          </g>
        );
      })}
      {/* ثنيات الثوب */}
      <path d={`M${hip}L${near.knee}L${near.hem}M${(hx + sx) / 2 + 8} ${(hy + sy) / 2}L${hx + 7} ${hy}`}
        fill="none" stroke="#d5cdb9" strokeWidth="2" strokeLinecap="round" />
      <Taper a={sh} b={[fx + 2, fy + 8]} r1={7} r2={6} c="#b77c59" />
      {fy > -60 && arm()}
      <g transform={`translate(${fx} ${fy}) rotate(${turnAt(t) ? 0 : tilt})`}><Head turn={turnAt(t)} /></g>
      {fy <= -60 && arm()}
    </g>
  );
}

const Star = ({ x, y, d }) => (
  <path className="sp-spark" style={{ animationDelay: `${d}s` }}
    d={`M${x} ${y - 11}Q${x} ${y} ${x + 11} ${y}Q${x} ${y} ${x} ${y + 11}Q${x} ${y} ${x - 11} ${y}Q${x} ${y} ${x} ${y - 11}Z`}
    fill="#fff" />
);

const GoldBars = () => (
  <g>
    {[[-32, 8], [2, 8], [-15, -16]].map(([x, y]) => (
      <g key={`${x}${y}`} transform={`translate(${x} ${y})`}>
        <path d="M0 22L6 0H26L32 22Z" fill="url(#gold)" stroke="#7a5200" strokeWidth="2" />
        <path d="M8 4H24" stroke="#fff8cf" strokeWidth="2" />
      </g>
    ))}
  </g>
);

const MoneyBag = () => (
  <g stroke="#4a3210" strokeWidth="2" strokeLinejoin="round">
    <path d="M-9 -16L-17 -30Q-8 -26 0 -31Q8 -26 17 -30L9 -16Z" fill="#b98a46" />
    <path d="M-9 -16C-38 4 -34 30 0 30S38 4 9 -16Z" fill="#cfa15a" />
    <rect x="-11" y="-19" width="22" height="6" rx="3" fill="#7d1f35" />
    <circle cy="8" r="11" fill="url(#gold)" />
    <path d={star8(0, 8, 6)} fill="#7a5200" stroke="none" />
  </g>
);

const Bill = () => (
  <g transform="rotate(-14)">
    <rect x="-26" y="-15" width="52" height="30" rx="3" fill="#8fcf8a" stroke="#1f5c34" strokeWidth="2" />
    <rect x="-21" y="-10" width="42" height="20" fill="none" stroke="#1f5c34" />
    <circle r="7" fill="#e4f5d8" stroke="#1f5c34" />
  </g>
);

const Coin = () => (
  <g>
    <circle r="17" fill="url(#gold)" stroke="#7a5200" strokeWidth="2" />
    <circle r="12" fill="none" stroke="#a87400" />
    <path d={star8(0, 0, 8)} fill="#b98200" />
  </g>
);

const Rose = () => (
  <g>
    <path d="M0 10Q4 22 0 32" fill="none" stroke="#2f7a3e" strokeWidth="3" />
    <path d="M1 22Q14 12 19 18Q12 29 1 22Z" fill="#3f9a50" />
    <circle r="15" fill="#b81f45" />
    <path d="M-14 -2Q-9 17 0 14Q13 15 14 -2Q6 9 0 5Q-7 9 -14 -2Z" fill="#dc3b5f" />
    <path d="M-8 -5Q0 -14 8 -5Q6 4 -1 3Q-7 0 -3 -5Q2 -8 3 -3" fill="none" stroke="#ff9db0" strokeWidth="2" strokeLinecap="round" />
  </g>
);

const Bouquet = () => (
  <g>
    {[[-18, 2, -25], [18, 2, 25], [0, -12, 0]].map(([x, y, r]) => (
      <g key={x} transform={`translate(${x} ${y}) rotate(${r})`}><Rose /></g>
    ))}
  </g>
);

const TREASURE = { money: MoneyBag, gold: GoldBars, rose: Bouquet };
const FALLING = { money: [MoneyBag, Bill], gold: [Coin, Coin], rose: [Rose, Rose] };

// نجمة إسلامية ثمانية للزخرفة
const star8 = (cx, cy, r) =>
  Array.from({ length: 16 }, (_, i) => {
    const a = (i * Math.PI) / 8, k = i % 2 ? r * 0.7 : r;
    return `${i ? "L" : "M"}${cx + k * Math.cos(a)} ${cy + k * Math.sin(a)}`;
  }).join("") + "Z";

const Door = memo(function Door({ x, w, top, type, open }) {
  const B = 470, half = w / 2, cx = x + half, h = B - top;
  const Treasure = TREASURE[type];
  const arch = `M${x} ${B}V${top + 120}Q${x} ${top + 48} ${cx} ${top}Q${x + w} ${top + 48} ${x + w} ${top + 120}V${B}Z`;
  return (
    <g>
      <path d={arch} fill="none" stroke="#e9dcc0" strokeWidth="14" />
      <clipPath id={`c${x}`}><path d={arch} /></clipPath>
      <g clipPath={`url(#c${x})`}>
        <rect x={x} y={top} width={w} height={h} fill="#123c46" />
        {open && (
          <g transform={`translate(${cx} ${top + h * 0.52})`}>
            <circle r={half * 1.25} fill="url(#glow)" />
            <g transform={`scale(${w / 100})`}>
              <Treasure />
            </g>
          </g>
        )}
        {[0, 1].map((s) => {
          const lx = x + s * half, mid = lx + half / 2;
          return (
            <g key={s} className={open ? "sp-leaf sp-open" : "sp-leaf"} style={{ transformOrigin: `${x + s * w}px 0px` }}>
              <rect x={lx} y={top} width={half} height={h} fill="url(#wood)" stroke="#3d2010" strokeWidth="2" />
              <rect x={lx + 8} y={top + 105} width={half - 16} height={h - 115} rx="3" fill="none" stroke="#d6a85a" strokeWidth="2" />
              {[0.45, 0.62, 0.79].map((f) => (
                <path key={f} d={star8(mid, top + h * f, half * 0.27)} fill="#3d2010" fillOpacity=".45" stroke="#e8c468" strokeWidth="1.5" />
              ))}
              <circle cx={s ? lx + 9 : lx + half - 9} cy={top + h * 0.7} r="5" fill="none" stroke="url(#gold)" strokeWidth="3" />
            </g>
          );
        })}
      </g>
      <path d={arch} fill="none" stroke="url(#gold)" strokeWidth="6" />
      <path d={star8(cx, top - 4, 10)} fill="url(#gold)" />
      {open && <path d={`M${x} ${B}H${x + w}L${x + w + 14} ${B + 70}H${x - 14}Z`} fill="url(#ray)" />}
      {open && Array.from({ length: 7 }, (_, i) => (
        <g key={i} transform={`translate(${cx} ${B - 80})`}>
          <g className="sp-fly" style={{ "--x": `${((i * 37) % 90) - 45}px`, "--y": `${30 + ((i * 29) % 60)}px`, animationDelay: `${i * 0.34}s` }}>
            {(() => { const Item = FALLING[type][i % 2]; return <g transform="scale(.6)"><Item /></g>; })()}
          </g>
        </g>
      ))}
      {open && [[0.18, 0.3], [0.85, 0.42], [0.25, 0.72], [0.78, 0.2]].map(([a, b], i) => (
        <Star key={i} x={x + a * w} y={top + b * h} d={i * 0.3} />
      ))}
    </g>
  );
});

// أعداد ثابتة تبدو عشوائية
const rnd = (i, n) => {
  const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453;
  return (v - Math.floor(v)) * n;
};

const Sky = memo(function Sky() {
  return (
    <div className="sp-sky" aria-hidden="true">
      <div className="sp-dawn" />
      {Array.from({ length: 60 }, (_, i) => (
        <i key={i} className="sp-star" style={{ left: `${rnd(i, 100)}%`, top: `${rnd(i + 61, 65)}%`, animationDelay: `${rnd(i + 17, 3)}s` }} />
      ))}
      <div className="sp-sun" />
      <svg className="sp-moon" viewBox="0 0 40 40">
        <path d="M27 3A18 18 0 1 0 37 29A15 15 0 0 1 27 3Z" fill="#ffe9a8" />
      </svg>
      {["4%", "88%"].map((left, i) => (
        <svg key={left} className="sp-lantern" style={{ left, animationDelay: `${-i * 1.7}s` }} viewBox="0 0 40 120">
          <path d="M20 0V52" stroke="#c9a24a" />
          <path d="M12 62Q20 46 28 62Z M10 96H30L25 108H15Z" fill="#c9a24a" />
          <path d="M11 62H29L34 80L29 96H11L6 80Z" fill="#ffc95c" stroke="#8a6200" strokeWidth="2" />
          <path d="M20 62V96M11 62L15 80L11 96M29 62L25 80L29 96" stroke="#8a6200" fill="none" />
        </svg>
      ))}
    </div>
  );
});

const Magic = memo(function Magic() {
  return (
    <g style={{ pointerEvents: "none" }}>
      <g className="sp-rays">
        {[57, 200, 343].map((x) => (
          <path key={x} d={`M${x - 45} 470H${x + 45}L${x + 95} 700H${x - 95}Z`} fill="url(#ray)" />
        ))}
      </g>
      {Array.from({ length: 36 }, (_, i) => (
        <circle key={i} className="sp-dust" cx={rnd(i, 400)} cy={440 + rnd(i + 5, 250)} r={1 + rnd(i + 9, 2.5)}
          fill="#ffe08a" style={{ animationDelay: `${rnd(i + 3, 4)}s` }} />
      ))}
    </g>
  );
});

const Skyline = memo(function Skyline() {
  return (
    <g fill="#0a2740" opacity=".85">
      {[-520, -360, -200, -60, 460, 600, 760, 920].map((x, i) => (
        <g key={x}>
          <path d={`M${x - 60} 470V${260 + (i % 3) * 30}Q${x - 62} ${180 + (i % 3) * 30} ${x} ${150 + (i % 3) * 30}Q${x + 62} ${180 + (i % 3) * 30} ${x + 60} ${260 + (i % 3) * 30}V470Z`} />
          <path d={`M${x + 70} 470V${170 + (i % 2) * 40}l8 -22l8 22V470Z`} />
          <path d={`M${x - 8} 330V312Q${x} 298 ${x + 8} 312V330Z`} fill="#ffc95c" />
        </g>
      ))}
      {[125, 275].map((x) => (
        <g key={x}>
          <path d={`M${x - 9} 470V90H${x - 13}V80H${x - 7}V52Q${x - 9} 42 ${x} 30Q${x + 9} 42 ${x + 7} 52V80H${x + 13}V90H${x + 9}V470Z`} />
          <path d={`M${x} 30V18`} stroke="#e8c468" strokeWidth="2" />
          <circle cx={x} cy="15" r="3.5" fill="#e8c468" />
          <path d={`M${x - 3} 70V60Q${x} 54 ${x + 3} 60V70Z`} fill="#ffc95c" />
        </g>
      ))}
      {[57, 343].map((x) => (
        <path key={x} d={`M${x - 62} 470V150Q${x - 66} 92 ${x} 58Q${x + 66} 92 ${x + 62} 150V470Z`} />
      ))}
    </g>
  );
});

// المسبحة: خط التحميل
const Beads = ({ progress }) => (
  <svg className="sp-beads" viewBox="0 0 340 44" role="progressbar" aria-valuenow={Math.round(progress * 100)}>
    <path d="M10 10Q170 44 330 10" fill="none" stroke="#e8c46866" />
    {Array.from({ length: 33 }, (_, i) => {
      const k = i / 32, on = progress * 33 >= i + 1;
      return <circle key={i} cx={10 + 320 * k} cy={10 + 68 * k * (1 - k)} r={on ? 4.6 : 3.6}
        fill={on ? "#ffd866" : "#ffffff30"} stroke={on ? "#8a6200" : "none"} />;
    })}
  </svg>
);

const greeting = () => (new Date().getHours() < 12 ? "صباح الخير والبركة" : "مساء الخير والبركة");

// وقت اليوم حسب ساعة جهاز المستخدم
const dayPeriod = () => {
  const h = new Date().getHours();
  if (h >= 5 && h < 11) return "morning";
  if (h >= 11 && h < 16) return "noon";
  if (h >= 16 && h < 19) return "sunset";
  return "night";
};

export default function SplashScreen({ onFinish }) {
  const [t, setT] = useState(0);
  const [hello] = useState(greeting);
  const [period] = useState(dayPeriod);
  const done = useRef(onFinish);
  const skipped = useRef(false);
  const frame = useRef(0);
  const [bursts, setBursts] = useState([]);
  const nextId = useRef(0);
  const sparkle = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    const b = { id: nextId.current++, x: e.clientX - box.left, y: e.clientY - box.top };
    setBursts((list) => [...list.slice(-5), b]);
  };
  useEffect(() => {
    done.current = onFinish;
  }, [onFinish]);

  // يمنع استدعاء onFinish مرتين عند الضغط على الزر
  const finish = useCallback(() => {
    if (skipped.current) return;
    skipped.current = true;
    cancelAnimationFrame(frame.current);
    done.current?.();
  }, []);

  useEffect(() => {
    let start;
    skipped.current = false;
    const tick = (now) => {
      start ??= now;
      const s = (now - start) / 1000;
      setT(Math.min(s, END));
      if (s < END) frame.current = requestAnimationFrame(tick);
      else finish();
    };
    frame.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame.current);
  }, [finish]);

  return createPortal(
    <div className={`sp-splash sp-p-${period}${t > 7 ? " sp-lit" : ""}${t > 19 ? " sp-finale" : ""}`} onPointerDown={sparkle}>
      {bursts.map((b) => (
        <svg key={b.id} className="sp-burst" style={{ left: b.x, top: b.y }} viewBox="-50 -50 100 100" aria-hidden="true"
          onAnimationEnd={() => setBursts((list) => list.filter((v) => v.id !== b.id))}>
          <path d={star8(0, 0, 22)} fill="none" stroke="#ffe9a8" strokeWidth="2" />
          {Array.from({ length: 8 }, (_, i) => (
            <path key={i} d={star8(36 * Math.cos(i * Math.PI / 4), 36 * Math.sin(i * Math.PI / 4), 5)} fill="#ffd866" />
          ))}
        </svg>
      ))}
      <Sky />
      <div className="sp-top">
      <p className={t > 7 ? "sp-hello sp-gone" : "sp-hello"} dir="rtl" lang="ar">{hello}</p>
      <p className={t > 7 ? "sp-ayah sp-show" : "sp-ayah"} dir="rtl" lang="ar">
        ﴿إِنَّ الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ وَأَقَامُوا الصَّلَاةَ وَآتَوُا الزَّكَاةَ لَهُمْ أَجْرُهُمْ عِندَ رَبِّهِمْ وَلَا خَوْفٌ عَلَيْهِمْ وَلَا هُمْ يَحْزَنُونَ﴾
        <small>[البقرة: 277]</small>
      </p>
      </div>
      <svg className="sp-scene" viewBox="0 8 400 682" role="img" aria-label="رجل يصلي أمام أبواب تنفتح">
        <defs>
          <linearGradient id="ray" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#ffd866" stopOpacity=".55" /><stop offset="1" stopColor="#ffd866" stopOpacity="0" /></linearGradient>
          <radialGradient id="skin" cx=".35" cy=".35"><stop stopColor="#e6b48e" /><stop offset="1" stopColor="#a96f4d" /></radialGradient>
          <linearGradient id="gold" x2="1" y2="1"><stop stopColor="#fff1a8" /><stop offset=".5" stopColor="#e7ac22" /><stop offset="1" stopColor="#fbd766" /></linearGradient>
          <linearGradient id="wood" x2="1"><stop stopColor="#8a5530" /><stop offset="1" stopColor="#57301a" /></linearGradient>
          <radialGradient id="glow"><stop stopColor="#fffbe6" /><stop offset="1" stopColor="#e9a926" /></radialGradient>
        </defs>
        <rect x="-3000" y="470" width="6400" height="600" fill="#06282a" opacity=".75" />
        <Skyline />
        <Door x={6} w={102} top={82} type="money" open={t > 7} />
        <Door x={142} w={116} top={26} type="gold" open={t > 7.4} />
        <Door x={292} w={102} top={82} type="rose" open={t > 7.8} />

        {/* سجادة صلاة: يقف في أولها ويسجد عند المحراب */}
        <path d="M148 624H302L288 682H126Z" fill="#14603f" stroke="url(#gold)" strokeWidth="4" />
        <path d="M156 631H292L282 675H138Z" fill="#7d1f35" stroke="#e8c468" strokeDasharray="5 3" />
        <path d="M284 639H190Q172 639 147 654Q168 667 186 668H277" fill="#14603f" stroke="#e8c468" strokeWidth="2" />
        {Array.from({ length: 10 }, (_, i) => (
          <path key={i} stroke="#f3e2b0" strokeWidth="2"
            d={`M${148 - i * 2.4} ${624 + i * 6.4}h-9M${302 - i * 1.55} ${624 + i * 6.4}h9`} />
        ))}
        {t > 7 && <Magic />}
        <Man t={t} />
      </svg>

      <Beads progress={Math.min(t / LOAD, 1)} />
      <div className="sp-slot">
        <button type="button" className={t >= LOAD ? "sp-enter" : "sp-skip"} onClick={finish}>
          {t >= LOAD ? "الدخول إلى التطبيق" : "تخطي"}
        </button>
      </div>
    </div>,
    document.body
  );
}