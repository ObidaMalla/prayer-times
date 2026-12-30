import { useState } from "react";
import { Button, Dialog, DialogActions, DialogTitle, Typography } from "@mui/material";

export default function ExitDialog({ open, cancel, confirm }) {
  // true: ما قدرنا نطلع، فمنعرض شاشة الوداع
  const [left, setLeft] = useState(false);

  const handleExit = () => {
    confirm(); // بيرجع للصفحة يلي قبل الموقع، إذا موجودة

    // إذا بعد نص ثانية لسا نحنا هون، يعني ما في محل نرجعله
    setTimeout(() => setLeft(true), 500);
  };

  return (
    <>
      {/* نافذة السؤال */}
      <Dialog open={open} onClose={cancel}>
        <DialogTitle sx={{ textAlign: "center" }}>
          هل تريد حقاً مغادرة التطبيق؟
        </DialogTitle>

        <DialogActions sx={{ justifyContent: "center", paddingBottom: 2, gap: 2 }}>
          <Button variant="contained" onClick={cancel}>
            البقاء
          </Button>
          <Button variant="outlined" color="error" onClick={handleExit}>
            مغادرة
          </Button>
        </DialogActions>
      </Dialog>

      {/* شاشة الوداع: fullScreen يعني بتغطي الصفحة كلها */}
      <Dialog
        fullScreen
        open={left}
        slotProps={{
          paper: {
            sx: {
              backgroundColor: "#15110d",
              color: "white",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              gap: 2,
              padding: 3,
            },
          },
        }}
      >
        <Typography variant="h4">في أمان الله 🤲</Typography>
        <Typography>يمكنك الآن إغلاق الصفحة</Typography>
        <Button variant="outlined" onClick={() => setLeft(false)}>
          العودة إلى التطبيق
        </Button>
      </Dialog>
    </>
  );
}