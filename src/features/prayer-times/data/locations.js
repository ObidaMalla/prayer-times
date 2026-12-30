// Country: بيانات الدول، State: المحافظات
import { Country, State } from "country-state-city";
// القاموس يلي ولّده السكربت: الرمز ← الاسم العربي
import statesAr from "./statesAr.json";

// بتترجم رمز الدولة لاسمها بالعربي
const arabicNames = new Intl.DisplayNames(["ar"], { type: "region" });

// قائمة كل الدول مرتبة أبجدياً
export const countries = Country.getAllCountries()
  .map((c) => ({ code: c.isoCode, name: arabicNames.of(c.isoCode) }))
  .sort((a, b) => a.name.localeCompare(b.name, "ar"));

// محافظات دولة وحدة
export function getGovernorates(countryCode) {
  return State.getStatesOfCountry(countryCode)
    // منشيل يلي ما إلها إحداثيات
    .filter((s) => s.latitude && s.longitude)
    .map((s) => ({
      code: s.isoCode,
      // مفتاح القاموس متل "SY-ID"
      name: statesAr[`${countryCode}-${s.isoCode}`] ?? s.name,
      latitude: s.latitude,
      longitude: s.longitude,
    }));
}