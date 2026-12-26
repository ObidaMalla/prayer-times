import { Autocomplete, TextField } from "@mui/material";
import { countries } from "../data/locations";
import "./LocationSelect.css";

// منوحّد الهمزات بالبحث
const normalize = (text) => text.toLowerCase().replace(/[أإآ]/g, "ا");

// مربع بحث منستخدمه مرتين
function SearchSelect({ label, value, options, onChange }) {
  return (
    <Autocomplete
      dir="ltr"
      className="location__select"
      options={options}
      value={options.find((o) => o.code === value) ?? null} // المربع بده الكائن كامل
      getOptionLabel={(o) => o.name} // النص الظاهر
      getOptionKey={(o) => o.code}
      isOptionEqualToValue={(o, selected) => o.code === selected.code}
      filterOptions={(list, { inputValue }) =>
        list.filter((o) => normalize(o.name).includes(normalize(inputValue)))
      }
      onChange={(event, option) => onChange(option?.code ?? "")} // المسح بيرجع نص فاضي
      noOptionsText="ما في نتائج"
      slotProps={{ paper: { className: "location__paper" } }} // القائمة المنسدلة
      renderInput={(params) => <TextField {...params} label={label} />}
    />
  );
}

export default function LocationSelect({ countryCode, governorateCode, governorates, onCountryChange, onGovernorateChange }) {
  return (
    <div className="location">
      <SearchSelect label="الدولة" value={countryCode} options={countries} onChange={onCountryChange} />
      {/* بيظهر بس بعد اختيار الدولة */}
      {countryCode && (
        <SearchSelect label="المحافظة" value={governorateCode} options={governorates} onChange={onGovernorateChange} />
      )}
    </div>
  );
}