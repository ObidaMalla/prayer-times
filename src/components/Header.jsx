import AccessTimeIcon from "@mui/icons-material/AccessTime"; // أيقونة الساعة
import "./Header.css"; // تنسيق الهيدر

// children: أي شي منحطه بين <Header> و </Header>، متل child بفلاتر
export default function Header({ cityName, today, hijriDate, nextName, countdown, children }) {
  return (
    <header className="header">
      {/* اليمين: التاريخ والمدينة */}
      <div className="header__box">
        <p className="header__date">
          {today.date} |{" "}
          {/* bdi بتعزل اتجاه الساعة عن التاريخ */}
          <bdi dir="rtl">
            <AccessTimeIcon className="header__icon" />
            {today.time}
          </bdi>
        </p>
        {/* التاريخ الهجري */}
        <p className="header__hijri">{hijriDate}</p>
        <h1>{cityName}</h1>
      </div>

      {/* النص: اختيار المكان */}
      <div className="header__box">{children}</div>

      {/* اليسار: العداد */}
      <div className="header__box">
        <span className="header__title">
          {/* الشروق مو صلاة، فما منكتب قبله "صلاة" */}
          ⏳ متبقي حتى {nextName === "الشروق" ? nextName : `صلاة ${nextName}`}
        </span>
        {/* ltr مشان ما تنقلب الأرقام */}
        <div className="header__countdown" dir="ltr">{countdown}</div>
      </div>
    </header>
  );
}