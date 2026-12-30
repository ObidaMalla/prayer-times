 

import { useState } from "react";
import { Drawer } from "@mui/material";
import "./SideMenu.css";

// خيارات القائمة: key للكود، label للعرض
const pages = [
  { key: "times", label: "🕌 أوقات الصلاة" },
  { key: "qibla", label: "🕋 القبلة" },
  { key: "quran", label: "📖 القرآن الكريم" },
  { key: "juz", label: "📚 أجزاء القرآن" },
  { key: "favorites", label: "⭐ آياتي المفضلة" },
  { key: "bookmarks", label: "🔖 المحفوظات" },
  { key: "tasbih", label: "📿 المسبحة" },
];

export default function SideMenu({ page, onSelect }) {
  const [open, setOpen] = useState(false); // مسكرة بالبداية

  return (
    <>
      {/* زر ثابت بالزاوية */}
      <button className="menu-button" aria-label="القائمة" onClick={() => setOpen(true)}>☰</button>

      <Drawer anchor="right" open={open} onClose={() => setOpen(false)} slotProps={{ paper: { className: "menu" } }}>
        <nav dir="rtl">
          {pages.map((item) => (
            <button
              key={item.key}
              className={`menu__item ${page === item.key ? "menu__item--active" : ""}`} // تمييز الحالية
              onClick={() => {
                onSelect(item.key); // منغير الصفحة
                setOpen(false); // ومنسكر القائمة
              }}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </Drawer>
    </>
  );
}