import { useState } from "react";
import { Drawer } from "@mui/material";
import "./SideMenu.css";

// أيقونات بخط موحّد بدل الإيموجي
const icons = {
  times: "M3 21h18M6 21v-6a6 6 0 0 1 12 0v6M12 9V5M10 21v-3a2 2 0 0 1 4 0v3M3 21V10M21 21V10",
  qibla: "M4 7l8-4 8 4v10l-8 4-8-4zM4 7l8 4 8-4M12 11v10M4 11l8 4 8-4",
  quran: "M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14",
  juz: "M4 4h4v16H4zM10 4h4v16h-4zM16.5 5l3.800-1 3 15-3.800 1z",
  favorites: "M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.400-3-5.400 3 1.100-6L3.200 9.400l6.100-.8z",
  bookmarks: "M6 3h12v18l-6-4-6 4z",
    adhkar: "M12 3a9 9 0 1 0 9 9c-5 2-11-4-9-9zM18 3v4M16 5h4",
  tasbih: "M7.4 14.3a.8 .8 0 1 0 1.6 0a.8 .8 0 1 0-1.6 0M5.0 11a.8 .8 0 1 0 1.6 0a.8 .8 0 1 0-1.6 0M5.0 7a.8 .8 0 1 0 1.6 0a.8 .8 0 1 0-1.6 0M7.4 3.7a.8 .8 0 1 0 1.6 0a.8 .8 0 1 0-1.6 0M11.2 2.5a.8 .8 0 1 0 1.6 0a.8 .8 0 1 0-1.6 0M15.0 3.7a.8 .8 0 1 0 1.6 0a.8 .8 0 1 0-1.6 0M17.4 7a.8 .8 0 1 0 1.6 0a.8 .8 0 1 0-1.6 0M17.4 11a.8 .8 0 1 0 1.6 0a.8 .8 0 1 0-1.6 0M15.0 14.3a.8 .8 0 1 0 1.6 0a.8 .8 0 1 0-1.6 0M12 14.6v3.4M12 18l-2.2 4M12 18v4M12 18l2.2 4",
};

const pages = [
  { key: "times", label: "أوقات الصلاة" },
  { key: "qibla", label: "القبلة" },
  { key: "quran", label: "القرآن الكريم" },
  { key: "juz", label: "أجزاء القرآن" },
  { key: "favorites", label: "آياتي المفضلة" },
  { key: "bookmarks", label: "المحفوظات" },
  { key: "adhkar", label: "الأذكار" },
    { key: "tasbih", label: "المسبحة" },
];

const Icon = ({ d }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} />
  </svg>
);

export default function SideMenu({ page, onSelect }) {
  const [open, setOpen] = useState(false); // مسكرة بالبداية

  return (
    <>
      <button type="button" className="sm-toggle" aria-label="فتح القائمة" onClick={() => setOpen(true)}>
        <Icon d="M4 7h16M4 12h16M10 17h10" />
      </button>

      <Drawer transitionDuration={500} anchor="right" open={open} onClose={() => setOpen(false)} slotProps={{ paper: { className: "sm-paper" } }}>
        <div dir="rtl" className="sm-body">
          <header className="sm-head">
            <h2>القائمة</h2>
            <button type="button" className="sm-close" aria-label="إغلاق القائمة" onClick={() => setOpen(false)}>
              <Icon d="M6 6l12 12M18 6L6 18" />
            </button>
          </header>

          <nav className="sm-grid">
            {pages.map((item, i) => (
              <button
                type="button"
                key={item.key}
                className={`sm-item ${page === item.key ? "sm-active" : ""}`}
                aria-current={page === item.key ? "page" : undefined}
                style={{ "--i": i }}
                onClick={() => {
                  onSelect(item.key); // منغير الصفحة
                  setOpen(false); // ومنسكر القائمة
                }}
              >
                <span className="sm-star"><Icon d={icons[item.key]} /></span>
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

        </div>
      </Drawer>
    </>
  );
}