import { Box, Typography } from "@mui/material";
import { keyframes } from "@emotion/react";
import AccessTimeIcon from '@mui/icons-material/AccessTime';
// لمعان العداد: توهج خفيف بيقوى ويضعف
const glow = keyframes`
  0%, 100% { text-shadow: 0 0 2px rgba(224, 185, 115, 0.3); }
  50% { text-shadow: 0 0 8px rgba(255, 215, 130, 0.6); }
`;

// تنسيق مشترك للصناديق التلاتة، مشان ما نكرره
const boxStyle = {
  padding: 2,
  borderRadius: 4,
  textAlign: "center",
  border: "1px solid rgba(224, 185, 115, 0.35)",
  backgroundColor: "rgba(0, 0, 0, 0.3)", // أسود شفاف، بيغمّق فوق أي خلفية
  transition: "all 0.3s ease",
  "&:hover": {
    borderColor: "#e0b973",
    backgroundColor: "rgba(0, 0, 0, 0.45)",
    boxShadow: "0 8px 24px rgba(0, 0, 0, 0.4)",
  },
};

// children: أي شي منحطه بين <Header> و </Header>، متل child بفلاتر
export default function Header({ cityName, today, hijriDate, nextName, countdown, children }) {
  return (
    // شبكة: عمود واحد بالشاشات الصغيرة، وتلات أعمدة بالكبيرة
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", lg: "1fr auto 1fr" },
        gap: 2,
      }}
    >
      {/* اليمين: التاريخ والمدينة */}
      <Box sx={boxStyle}>
       {/* marginBottom: 2.5 يعني 20px، لأنه كل 1 بـ MUI بيساوي 8px */}
<Typography variant="body1" sx={{ opacity: 0.6, marginBottom: 2.5 }}>
  {today.date} <hr/>
  <bdi dir="rtl">
    <AccessTimeIcon sx={{ fontSize: 18, verticalAlign: "middle", marginInlineEnd: 0.5 }} />
    {today.time}
  </bdi>
</Typography>
        {/* التاريخ الهجري */}
        <Typography variant="body1" sx={{ color: "#e0b973" }}>
          {hijriDate}
        </Typography>
        <Typography variant="h4">{cityName}</Typography>
      </Box>

      {/* النص: هون رح تنعرض قائمة المدينة */}
      <Box sx={{ ...boxStyle, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {children}
      </Box>

      {/* اليسار: العداد */}
      <Box sx={boxStyle}>
        {/* الشريط الغامق تبع العنوان */}
        <Typography
          variant="h6"
          component="div"
          sx={{
            display: "inline-block", // الشريط على قد النص
            paddingX: 2.5,
            paddingY: 0.5,
            marginBottom: 1,
            borderRadius: 10,
            fontWeight: "bold",
            color: "#ffd782",
            backgroundColor: "#15110d",
            border: "1px solid #e0b973",
          }}
        >
          {/* الشروق مو صلاة، فما منكتب قبله "صلاة" */}
          ⏳ متبقي حتى {nextName === "الشروق" ? nextName : `صلاة ${nextName}`}
        </Typography>
        <Typography
          variant="h3"
          dir="ltr"
          sx={{
            fontWeight: "bold",
            whiteSpace: "nowrap",
            color: "#ffe3a8",
            animation: `${glow} 3s ease-in-out infinite`, // أبطأ وأهدى
          }}
        >
          {countdown}
        </Typography>
      </Box>
    </Box>
  );
}