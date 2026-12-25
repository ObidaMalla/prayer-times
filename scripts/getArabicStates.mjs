import { writeFile } from "node:fs/promises";

// استعلام: كل منطقة إلها رمز ISO 3166-2 (متل SY-HL) مع اسمها العربي
const query = `
  SELECT ?code ?label WHERE {
    ?item wdt:P300 ?code .
    ?item rdfs:label ?label .
    FILTER(LANG(?label) = "ar")
  }`;

const url =
  "https://query.wikidata.org/sparql?format=json&query=" +
  encodeURIComponent(query);

// Wikidata بتطلب تعرّف عن برنامجك بـ User-Agent
const response = await fetch(url, {
  headers: { "User-Agent": "prayer-times-learning-app/1.0" },
});

if (!response.ok) throw new Error(`فشل الطلب: ${response.status}`);

const result = await response.json();

// منحول النتيجة لكائن: { "SY-HL": "محافظة حلب" }
const names = {};
for (const row of result.results.bindings) {
  // منشيل كلمة "محافظة" من أول الاسم
  names[row.code.value] = row.label.value.replace(/^محافظة /, "");
}

await writeFile("src/data/statesAr.json", JSON.stringify(names, null, 2));
console.log("عدد الأسماء:", Object.keys(names).length);