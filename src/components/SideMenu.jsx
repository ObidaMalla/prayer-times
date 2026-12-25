import { useState } from "react";  
import { Drawer, IconButton, List, ListItemButton, ListItemText } from "@mui/material"; // مكونات القائمة

const pages = [ // خيارات القائمة
  { key: "times", label: "🕌 أوقات الصلاة" }, // key للكود، label للعرض
  { key: "qibla", label: "🕋 القبلة" },
];

export default function SideMenu({ page, onSelect }) { // الصفحة الحالية ودالة تغييرها
  const [open, setOpen] = useState(false); // القائمة مسكرة بالبداية

  return (
    <> {/* Fragment */}
      <IconButton // زر الفتح
        aria-label="القائمة" // اسم لقارئ الشاشة
        onClick={() => setOpen(true)} // بيفتح القائمة
        sx={{
          position: "fixed", // ثابت حتى مع الـ scroll
          top: 12, // البعد من فوق
          right: 12, // البعد من اليمين
          color: "#ffd782", // لون الرمز
          backgroundColor: "#15110d", // خلفية الزر
          width: 48, // العرض
          height: 48, // الارتفاع
          "&:hover": { backgroundColor: "#3a3128" }, // لون عند مرور الماوس
        }}
      >
        ☰
      </IconButton>

      <Drawer // القائمة الجانبية
        anchor="right" // بتطلع من اليمين
        open={open} // مفتوحة أو لا
        onClose={() => setOpen(false)} // بتتسكر لما تكبس براتها
        slotProps={{ // تنسيق الأجزاء الداخلية
          paper: { // لوح القائمة نفسه
            sx: {
              width: { xs: "70%", md: "20%" }, // موبايل 70%، شاشة كبيرة 20%
              minWidth: { md: 240 }, // أقل عرض 240px
              backgroundColor: "#29231c", // اللون
              color: "white", // لون الكتابة
            },
          },
        }}
      >
        <List dir="rtl"> {/* قائمة من اليمين لليسار */}
          {pages.map((item) => ( // عنصر لكل صفحة
            <ListItemButton
              key={item.key} // معرّف فريد
              selected={page === item.key} // تمييز الصفحة الحالية
              onClick={() => {
                onSelect(item.key); // منغير الصفحة
                setOpen(false); // ومنسكر القائمة
              }}
            >
              <ListItemText primary={item.label} sx={{ textAlign: "right" }} /> {/* النص */}
            </ListItemButton>
          ))}
        </List>
      </Drawer>
    </>
  );
}