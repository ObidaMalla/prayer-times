import "./PrayerCard.css"; // تنسيق الكرت

// props جاية من PrayerGrid
export default function PrayerCard({ name, time, image, color, isNow }) {
  return (
    // منبعت لون الصلاة للـ CSS كمتغير
    <article className={`prayer ${isNow ? "prayer--now" : ""}`} style={{ "--color": color }}>
      {/* صندوق بيقص الصورة على شكل قوس */}
      <div className="prayer__frame">
        <img src={image} alt={name} />
      </div>

      <div className="prayer__info">
        <h3>{name}</h3>
        <p>{time}</p>
        {/* الشارة للصلاة الحالية بس */}
        {isNow && <span className="prayer__badge">الآن</span>}
      </div>
    </article>
  );
}