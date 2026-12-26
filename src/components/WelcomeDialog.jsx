import { useState } from "react";
import { Dialog, DialogActions, DialogContent, DialogTitle } from "@mui/material";
import "./WelcomeDialog.css";

export default function WelcomeDialog() {
  // true: النافذة مفتوحة أول ما يفتح الموقع
  const [open, setOpen] = useState(true);

  return (
    // بدون onClose: ما بتتسكر إلا بالزر
    <Dialog open={open} maxWidth="sm" fullWidth slotProps={{ paper: { className: "welcome" } }}>
      <DialogTitle className="welcome__title">
        <span className="welcome__mosque">🕌</span>
        أيها الإخوة والأخوات
        {/* كلمة تنبيه بالعريض */}
        <strong>تنبيه</strong>
      </DialogTitle>

      <DialogContent className="welcome__text">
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

      <DialogActions className="welcome__actions">
        <button onClick={() => setOpen(false)}>فهمت</button>
      </DialogActions>
    </Dialog>
  );
}