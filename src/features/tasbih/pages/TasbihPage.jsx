import { useEffect, useRef, useState } from "react";
import { createBeads, materials } from "./realBeads.jsx";
import "./TasbihPage.css";
import FloatingDhikr from "./FloatingDhikr";
const num = (n) => n.toLocaleString("ar-EG");

// قراءة من المتصفح
const load = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

// state بينحفظ لحاله
function useSaved(key, fallback) {
  const [value, setValue] = useState(() => load(key, fallback));
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // التخزين مسكّر
    }
  }, [key, value]);
  return [value, setValue];
}

export default function TasbihPage() {
  const [count, setCount] = useSaved("tasbih-count", 0);
  const [records, setRecords] = useSaved("tasbih-records", []);
  const [activeId, setActiveId] = useSaved("tasbih-active", null);
  const [material, setMaterial] = useSaved("tasbih-material", "wood");
  const [panel, setPanel] = useState(null); // "save" أو "records"
  const [name, setName] = useState("");
  const canvasRef = useRef(null);
  const beads = useRef(null);
  const state = useRef({ count, material });
  const down = useRef(null);
  const audio = useRef(null);

  const active = records.find((r) => r.id === activeId);
  useEffect(() => {
    state.current = {
      count,
      material: materials[material] ? material : "wood",
    };
  }, [count, material]);
  useEffect(() => {
    beads.current = createBeads(canvasRef.current, () => state.current);
    return () => beads.current.stop();
  }, []);

  // طقّة خشب: ضجة قصيرة مفلترة
  const clack = (frequency) => {
    audio.current ??= new AudioContext();
    const ctx = audio.current;
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.04, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++)
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 6;
    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = frequency;
    filter.Q.value = 4;
    source.buffer = buffer;
    source.connect(filter).connect(ctx.destination);
    source.start();
  };

  const tap = () => {
    const next = count + 1;
    clack(next % 33 === 0 ? 700 : 1800 + Math.random() * 400);
    navigator.vibrate?.(next % 33 === 0 ? [80, 60, 80] : 20);
    setCount(next);
    if (active)
      setRecords(
        records.map((r) => (r.id === activeId ? { ...r, count: next } : r)),
      );
  };

  // مسافة وEnter كمان بيسبّحوا
  useEffect(() => {
    const onKey = (e) => {
      if (panel || e.repeat || e.target.closest("button, input")) return;
      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        tap();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const onUp = (e) => {
    const start = down.current;
    down.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    // كبسة أو سحبة لتحت = تسبيحة، السحب الجانبي بس بيحرّك الخيط
    if (Math.hypot(dx, dy) < 12 || dy > Math.abs(dx)) {
      beads.current.push(
        e.clientX,
        e.clientY,
        e.clientX < window.innerWidth / 2 ? 5 : -5,
      );
      tap();
    }
  };

  const save = () => {
    if (!count || !name.trim()) return;
    const id = Date.now();
    setRecords([{ id, name: name.trim(), count }, ...records]);
    setActiveId(id);
    setName("");
    setPanel(null);
  };

  const resume = (r) => {
    setCount(r.count);
    setActiveId(r.id);
    setPanel(null);
  };

  return (
    <main className="tasbih" dir="rtl">
        <FloatingDhikr />
      <canvas
        ref={canvasRef}
        onPointerDown={(e) => (down.current = { x: e.clientX, y: e.clientY })}
        onPointerMove={(e) =>
          down.current &&
          beads.current.push(e.clientX, e.clientY, e.movementX * 0.4)
        }
        onPointerUp={onUp}
        aria-label="اكبس بأي مكان لتسبّح"
      />

      <header>
        <strong>{num(count)}</strong>
        <span>{active?.name ?? "اكبس بأي مكان"}</span>
      </header>

      <footer>
        {Object.entries(materials).map(([key, m]) => (
          <button
            key={key}
            className="tasbih__dot"
            style={{
              background: `radial-gradient(circle at 35% 30%, ${m.colors.join(",")})`,
            }}
            aria-label={m.label}
            onClick={() => setMaterial(key)}
          />
        ))}
        {!active && (
          <button disabled={!count} onClick={() => setPanel("save")}>
            حفظ
          </button>
        )}
        <button onClick={() => setPanel("records")}>المحفوظات</button>
        <button
          onClick={() => {
            setCount(0);
            setActiveId(null);
          }}
        >
          ذكر جديد
        </button>
      </footer>

      {panel && (
        <div className="tasbih__sheet">
          <button onClick={() => setPanel(null)}>رجوع للمسبحة</button>
          {panel === "save" ? (
            <>
              <input
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && save()}
                placeholder="مثلاً: استغفار"
                aria-label="اسم الذكر"
              />
              <button onClick={save}>احفظ {num(count)}</button>
            </>
          ) : (
            <>
              {records.length === 0 && <p>ما في شي محفوظ لسا.</p>}
              {records.map((r) => (
                <div key={r.id}>
                  <button className="tasbih__resume" onClick={() => resume(r)}>
                    <span>{r.name}</span>
                    <strong>{num(r.count)}</strong>
                  </button>
                  <button
                    onClick={() =>
                      setRecords(records.filter((x) => x.id !== r.id))
                    }
                  >
                    حذف
                  </button>
                </div>
              ))}
            </>
          )}
        </div>
      )}
    </main>
  );
}
