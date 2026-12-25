import { useState } from "react";
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from "@mui/material";
import { keyframes } from "@emotion/react";

// دخول النافذة: من صغيرة لحجمها مع نطة خفيفة
const popIn = keyframes`
  from { opacity: 0; transform: scale(0.6) translateY(60px); }
  to { opacity: 1; transform: scale(1) translateY(0); }
`;

// المسجد بيطلع وينزل
const float = keyframes`
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
`;

// الأسطر بتظهر من تحت
const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(15px); }
  to { opacity: 1; transform: translateY(0); }
`;

export default function WelcomeDialog() {
  // true: النافذة مفتوحة أول ما يفتح الموقع
  const [open, setOpen] = useState(true);

  return (
    // بدون onClose: ما بتتسكر إلا بالزر، مشان المستخدم يقرا التنبيه
    <Dialog
      open={open}
      maxWidth="sm"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            borderRadius: 6,
            color: "white",
            background: "linear-gradient(160deg, #3a3128, #1f2a56)",
            border: "2px solid #e0b973",
            animation: `${popIn} 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)`,
          },
        },
      }}
    >
      <DialogTitle sx={{ textAlign: "center" }}>
        <Box sx={{ fontSize: 56, animation: `${float} 3s ease-in-out infinite` }}>🕌</Box>
        أيها الإخوة والأخوات
        {/* كلمة تنبيه بالعريض */}
        {/* component="div": شكلها h5 بس بالـ HTML هي div */}
        <Typography
          variant="h5"
          component="div"
          sx={{ fontWeight: "bold", color: "#ffd782", marginTop: 1 }}
        >
          تنبيه
        </Typography>
      </DialogTitle>

      <DialogContent
        sx={{
          textAlign: "center",
          lineHeight: 2,
          // كل سطر بيظهر بحركة
          "& p": { animation: `${fadeUp} 0.6s ease both` },
          // تأخير مختلف لكل سطر، مشان يطلعوا ورا بعض
          "& p:nth-of-type(1)": { animationDelay: "0.3s" },
          "& p:nth-of-type(2)": { animationDelay: "0.6s" },
          "& p:nth-of-type(3)": { animationDelay: "0.9s" },
          "& p:nth-of-type(4)": { animationDelay: "1.2s" },
          "& p:nth-of-type(5)": { animationDelay: "1.5s" },
        }}
      >
        <p>هذا الموقع تم إنشاؤه للمساعدة في معرفة وقت الصلاة، لكن يجب الانتباه:</p>
        <p>إذا كنت في منطقة يوجد فيها أذان لمسجد قريب منك فالأولى أن تأخذ به.</p>
        <p>
          وإذا كنت في مكان الأذان فيه غير مسموع أو في منطقة بعيدة، فنرجو منك تأخير
          كل موعد صلاة ما يقارب 10 دقائق، بسبب تغير الأوقات بين منطقة وأخرى،
          ومن أجل أن تكون صلاتنا صحيحة.
        </p>
        <p><strong>التأخير للصلاة فقط، أما الصائم فلا يؤخر إمساكه.</strong></p>
        <p>وجزاكم الله خيراً</p>
      </DialogContent>

      <DialogActions sx={{ justifyContent: "center", paddingBottom: 3 }}>
        {/* الضغط بيخلي open تصير false فبتختفي النافذة */}
        <Button
          variant="contained"
          onClick={() => setOpen(false)}
          sx={{
            backgroundColor: "#e0b973",
            color: "#29231c",
            fontWeight: "bold",
            borderRadius: 10,
            paddingX: 5,
            "&:hover": { backgroundColor: "#ffd782", transform: "scale(1.08)" },
          }}
        >
          فهمت
        </Button>
      </DialogActions>
    </Dialog>
  );
}