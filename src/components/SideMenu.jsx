import { useState } from "react";
import { Drawer, IconButton, List, ListItemButton, ListItemText } from "@mui/material";

// خيارات القائمة: key للكود، label للعرض
const pages = [
  { key: "times", label: "🕌 أوقات الصلاة" },
  { key: "qibla", label: "🕋 القبلة" },
  { key: "quran", label: "📖 القرآن الكريم" },
];

export default function SideMenu({ page, onSelect }) {
  const [open, setOpen] = useState(false); // مسكرة بالبداية

  return (
    <>
      {/* زر ثابت بالزاوية */}
      <IconButton
        aria-label="القائمة"
        onClick={() => setOpen(true)}
        sx={{ position: "fixed", top: 12, right: 12, zIndex: 10, width: 48, height: 48, color: "#ffd782", backgroundColor: "#15110d", "&:hover": { backgroundColor: "#3a3128" } }}
      >
        ☰
      </IconButton>

      {/* القائمة الجانبية من اليمين */}
      <Drawer
        anchor="right"
        open={open}
        onClose={() => setOpen(false)} // بتتسكر لما تكبس براتها
        slotProps={{
          paper: { sx: { width: { xs: "70%", md: "20%" }, minWidth: { md: 240 }, backgroundColor: "#29231c", color: "white" } },
        }}
      >
        <List dir="rtl">
          {pages.map((item) => (
            <ListItemButton
              key={item.key}
              selected={page === item.key} // تمييز الصفحة الحالية
              onClick={() => {
                onSelect(item.key); // منغير الصفحة
                setOpen(false); // ومنسكر القائمة
              }}
            >
              <ListItemText primary={item.label} sx={{ textAlign: "right" }} />
            </ListItemButton>
          ))}
        </List>
      </Drawer>
    </>
  );
}