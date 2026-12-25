import { Autocomplete, Stack, TextField } from "@mui/material";
import { countries } from "../data/locations";

// منوحّد الهمزات بالبحث
const normalize = (text) => text.toLowerCase().replace(/[أإآ]/g, "ا");

// مربع بحث منستخدمه مرتين
function SearchSelect({ label, value, options, onChange }) {
  return (
    <Autocomplete
      dir="ltr"
      sx={{
        width: 230,
        "& .MuiInputLabel-root": { color: "#e0b973" },
        "& .MuiInputBase-root": { color: "white", borderRadius: 3 },
        "& .MuiOutlinedInput-notchedOutline": { borderColor: "#e0b973" },
        "& .MuiSvgIcon-root": { color: "#e0b973" },
      }}
      options={options}
      value={options.find((o) => o.code === value) ?? null}
      getOptionLabel={(o) => o.name}
      getOptionKey={(o) => o.code}
      isOptionEqualToValue={(o, selected) => o.code === selected.code}
      filterOptions={(list, { inputValue }) =>
        list.filter((o) => normalize(o.name).includes(normalize(inputValue)))
      }
      onChange={(event, option) => onChange(option?.code ?? "")}
      noOptionsText="ما في نتائج"
      slotProps={{ paper: { sx: { backgroundColor: "#3a3128", color: "white" } } }}
      renderInput={(params) => <TextField {...params} label={label} />}
    />
  );
}

export default function LocationSelect({
  countryCode, governorateCode, governorates, onCountryChange, onGovernorateChange,
}) {
  return (
    <Stack direction={{ xs: "column", sm: "row" }} spacing={2} useFlexGap>
      <SearchSelect label="الدولة" value={countryCode} options={countries} onChange={onCountryChange} />
      {countryCode && (
        <SearchSelect label="المحافظة" value={governorateCode} options={governorates} onChange={onGovernorateChange} />
      )}
    </Stack>
  );
}