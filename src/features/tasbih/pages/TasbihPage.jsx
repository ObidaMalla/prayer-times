import { useLocalStorage } from "../../../shared/hooks/useLocalStorage";
import "./TasbihPage.css";

const tasbihList = ["سبحان الله", "الحمد لله", "الله أكبر", "لا إله إلا الله", "أستغفر الله"];

const num = (n) => n.toLocaleString("ar-EG");

// اهتزاز خفيف على الموبايل
const buzz = (ms) => navigator.vibrate?.(ms);

export default function TasbihPage() {
  const [state, setState] = useLocalStorage("tasbih", { phrase: 0, count: 0 });
  const inRound = state.count % 33;
  // لما تكمل الدورة منعرضها ٣٣ مو صفر
  const shown = state.count > 0 && inRound === 0 ? 33 : inRound;

  const tap = () => {
    const count = state.count + 1;
    buzz(count % 33 === 0 ? 200 : 25);
    setState({ ...state, count });
  };

  return (
    <main className="tasbih" dir="rtl">
      <div className="tasbih__phrases">
        {tasbihList.map((p, i) => (
          <button
            key={p}
            className={state.phrase === i ? "active" : ""}
            onClick={() => setState({ phrase: i, count: 0 })}
          >
            {p}
          </button>
        ))}
      </div>

      {/* الحلقة بتتعبى كل ٣٣ تسبيحة */}
      <button className="tasbih__bead" style={{ "--fill": `${(shown / 33) * 360}deg` }} onClick={tap}>
        <span>
          <strong>{num(state.count)}</strong>
          {tasbihList[state.phrase]}
        </span>
      </button>

      <button className="tasbih__reset" onClick={() => setState({ ...state, count: 0 })}>
        تصفير العداد
      </button>
    </main>
  );
}