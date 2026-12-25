import { Box, Card, CardContent, CardMedia, Typography } from "@mui/material";
import { keyframes } from "@emotion/react";

// حركة نبض: ظل بيكبر ويصغر حول كرت الصلاة الحالية
const pulse = keyframes`
  0%, 100% { box-shadow: 0 0 8px 2px rgba(255, 215, 130, 0.5); }
  50% { box-shadow: 0 0 28px 8px rgba(255, 215, 130, 0.9); }
`;

// props جاية من App
export default function PrayerCard({ name, time, image, color, isNow }) {
  return (
    <Card
      sx={{
        // موبايل: الصورة جنب النص (Row)، أكبر: الصورة فوق
        display: { xs: "flex", sm: "block" },
        // بالموبايل بيوسّط الصورة والنص عمودياً
        alignItems: "center",
        borderRadius: 4,
        border: "3px solid",
        borderColor: isNow ? "#ffd782" : "transparent",
        // الصلاة الحالية إلها لونها الخاص
        backgroundColor: isNow ? color : "white",
        color: isNow ? "white" : "#222",
        // النتوء: بتطلع لفوق وبتكبر شوي
        transform: { md: isNow ? "translateY(-16px) scale(1.05)" : "none" },
        animation: isNow ? `${pulse} 2s ease-in-out infinite` : "none",
        transition: "all 0.35s ease", // الانتقال بنعومة
        // لما يمر الماوس
        "&:hover": {
          backgroundColor: color,
          color: "white",
          transform: "translateY(-14px)",
        },
        // تكبير الصورة مع الـ hover
        "&:hover img": { transform: "scale(1.08)" },
      }}
    >
      {/* صندوق بيقص الصورة لما تكبر */}
      <Box sx={{ overflow: "hidden", width: { xs: 90, sm: "100%" }, flexShrink: 0 }}>
        <CardMedia
          component="img" // منعرضها كعنصر <img>
          image={image} // مسار الصورة
          alt={name} // نص بديل إذا ما حملت
          sx={{ width: "100%", transition: "transform 0.5s ease" }}
        />
      </Box>

      {/* flex: 1 متل Expanded، النص بياخد باقي العرض */}
      <CardContent sx={{ flex: 1, paddingX: 1.5 }}>
        {/* اسم الصلاة */}
        <Typography variant="h6">{name}</Typography>

        {/* صف فيه الوقت وجنبه "الآن" */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap", // إذا الكرت ضيق بتنزل "الآن" لتحت
            gap: 1,
            marginTop: 1,
          }}
        >
          {/* الوقت: ltr مشان ما تنقلب AM/PM */}
          <Typography
            variant="h6"
            dir="ltr"
            sx={{ fontWeight: "bold", whiteSpace: "nowrap" }}
          >
            {time}
          </Typography>

          {/* && يعني: الشارة بتظهر بس للصلاة الحالية */}
          {isNow && (
            <Box
              component="span"
              sx={{
                paddingX: 1,
                borderRadius: 10,
                backgroundColor: "#ffd782",
                color: "#29231c",
                fontWeight: "bold",
                fontSize: 13,
              }}
            >
              الآن
            </Box>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}