import fs from "fs";
import path from "path";

const DATA_DIR = path.resolve("data");

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function readJson(name) {
  ensureDataDir();
  const filePath = path.join(DATA_DIR, `${name}.json`);
  if (!fs.existsSync(filePath)) {
    return name === "config"
      ? { disabled_countries: [], disabled_services: [] }
      : { services: {} };
  }
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    return name === "config"
      ? { disabled_countries: [], disabled_services: [] }
      : { services: {} };
  }
}

export function writeJson(name, data) {
  ensureDataDir();
  const filePath = path.join(DATA_DIR, `${name}.json`);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");
}

export function canonicalService(serviceName) {
  return String(serviceName || "DEFAULT").trim().toUpperCase();
}

export function normDigits(val) {
  return String(val || "").replace(/\D+/g, "");
}

export function detectCountryFromNumber(num) {
  const digits = normDigits(num);
  if (digits.startsWith("880")) return "BANGLADESH";
  if (digits.startsWith("966")) return "SAUDI";
  if (digits.startsWith("39")) return "ITALY";
  if (digits.startsWith("91")) return "INDIA";
  if (digits.startsWith("1")) return "USA";
  return "UNKNOWN";
}

export function deleteCustomBatch(serviceName, batchKey = "DEFAULT") {
  const svc = canonicalService(serviceName);
  const data = readJson("customNumbers");
  data.services = data.services || {};
  if (data.services[svc]) {
    if (batchKey === "ALL" || !data.services[svc][batchKey]) {
      delete data.services[svc];
    } else {
      delete data.services[svc][batchKey];
      if (!Object.keys(data.services[svc]).length) delete data.services[svc];
    }
    writeJson("customNumbers", data);
  }
}

export function deleteCustomCountryNumbers(serviceName, prefixOrCountry) {
  const svc = canonicalService(serviceName);
  const raw = String(prefixOrCountry || "").trim();
  const upper = raw.toUpperCase();
  const cleanPrefix = normDigits(raw);
  const data = readJson("customNumbers");
  const bucket = data.services?.[svc]?.DEFAULT;
  if (!bucket) return 0;

  const list =
    bucket.entries ||
    (bucket.numbers || []).map((n) => ({
      number: n,
      country: detectCountryFromNumber(n),
    }));
  const before = list.length;

  const kept = list.filter((it) => {
    const num = typeof it === "string" ? it : it.number;
    const country = String(
      (typeof it === "string" ? detectCountryFromNumber(it) : it.country) || ""
    ).toUpperCase();
    const matchCountry = upper && country === upper;
    const matchPrefix = cleanPrefix && normDigits(num).startsWith(cleanPrefix);
    return !(matchCountry || matchPrefix);
  });

  if (kept.length) {
    data.services[svc].DEFAULT = {
      label: "DEFAULT",
      entries: kept,
      numbers: kept.map((x) => x.number),
    };
  } else {
    delete data.services[svc];
  }
  writeJson("customNumbers", data);
  return before - kept.length;
}
