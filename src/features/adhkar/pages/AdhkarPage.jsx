import "./AdhkarPage.css";
import { useState } from "react";
import AdhkarReader from "../components/AdhkarReader";
import { morning } from "../data/morning";
import { evening } from "../data/evening";
import { sleep } from "../data/sleep";
import { prayer } from "../data/prayer";
import Treasures from "../components/Treasures";
// key هو نفسه اسم الصورة بمجلد public/adhkar
const categories = [
  { key: "morning", label: "أذكار الصباح" },
  { key: "evening", label: "أذكار المساء" },
  { key: "sleep", label: "أذكار النوم" },
  { key: "prayer", label: "أذكار بعد الصلاة" },
  { key: "treasures", label: "كنوز" },
  { key: "tasbih", label: "تسبيح" },
  { key: "hisn", label: "حصن المسلم" },
];

export default function AdhkarPage() {
    const [selected, setSelected] = useState(null); // القسم المفتوح
 if (selected === "morning") {
    return (
      <AdhkarReader
        title="أذكار الصباح"
        items={morning}
        onBack={() => setSelected(null)}
      />
    );
  }

  if (selected === "evening") {
    return (
      <AdhkarReader
        title="أذكار المساء"
        items={evening}
        onBack={() => setSelected(null)}
      />
    );
  }
   if (selected === "sleep") {
    return (
      <AdhkarReader
        title="أذكار قبل النوم"
        items={sleep}
        onBack={() => setSelected(null)}
      />
    );}
     if (selected === "prayer") {
    return (
      <AdhkarReader
        title="أذكار بعد الصلاة"
        items={prayer}
        onBack={() => setSelected(null)}
      />
    );
  }
  if (selected === "treasures") {
  return <Treasures onBack={() => setSelected(null)} />;
}
 

  return (
    <div className="adhkar" dir="rtl">
      <h2>الأذكار</h2>

      <div className="adhkar__grid">
      
              {categories.map((item, i) => (
          <button
            key={item.key}
            type="button"
                        onClick={() => setSelected(item.key)}
            className="adhkar__tile"
            style={{ "--i": i }} // ترتيب المربع، مشان التأخير
          >
            {/* alt فاضي، لأنه الاسم مكتوب تحت الصورة */}
            <img src={`/adhkar/${item.key}.png`} alt="" />
            <span>{item.label}</span>
          </button>
        ))}
     
     
      </div>
    </div>
  );
}