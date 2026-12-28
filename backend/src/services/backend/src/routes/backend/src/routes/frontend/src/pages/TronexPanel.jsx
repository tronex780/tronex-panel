import React, { useEffect, useMemo, useState } from "react";

const API_BASE = "/api/tronex";

async function apiGet(path) {
  const res = await fetch(`${API_BASE}${path}`);
  return res.json();
}

async function apiPost(path, body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return res.json();
}

export default function TronexPanel({ isOwner = true }) {
  const [dash, setDash] = useState(null);
  const [disabledCountries, setDisabledCountries] = useState([]);
  const [disabledServices, setDisabledServices] = useState([]);
  const [numService, setNumService] = useState("WHATSAPP");
  const [countryFilter, setCountryFilter] = useState("");
  const [msg, setMsg] = useState("");

  async function loadAll() {
    const d = await apiGet("/dashboard");
    if (d?.ok) {
      setDash(d);
      setDisabledCountries(d.config?.disabled_countries || []);
      setDisabledServices(d.config?.disabled_services || []);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  const serviceList = useMemo(() => {
    const base = dash?.services || ["WHATSAPP", "TELEGRAM"];
    const names = new Set(base.map((s) => String(s).toUpperCase()));
    const offSvc = new Set(
      (dash?.disabledServices || []).map((x) => String(x).toUpperCase())
    );
    return Array.from(names).filter((s) => isOwner || !offSvc.has(s));
  }, [dash, isOwner]);

  async function handleGetNumber() {
    const res = await apiPost("/number/assign", { service: numService });
    if (res?.ok) setMsg("Number assigned");
  }

  async function handleDeleteBatch() {
    await apiPost("/owner/numbers/delete-batch", {
      service: numService,
      batch: "ALL",
    });
    setMsg("Batch deleted.");
    loadAll();
  }

  async function handleDeleteCountry() {
    await apiPost("/owner/numbers/delete-country", {
      service: numService,
      filter: countryFilter,
    });
    setMsg("Country numbers removed.");
    loadAll();
  }

  return (
    <div className="p-4 space-y-4 bg-[#0b1324] text-slate-100 min-h-screen">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-bold">Tronex SMS Panel</h1>
        {msg ? <span className="text-xs text-emerald-300">{msg}</span> : null}
      </div>

      <div className="flex flex-wrap gap-2">
        <select
          value={numService}
          onChange={(e) => setNumService(e.target.value)}
          className="px-3 py-2 rounded-lg bg-[#111c33] border border-slate-700 text-sm"
        >
          {serviceList.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <button
          onClick={handleGetNumber}
          className="px-3 py-2 rounded-lg bg-sky-600 text-sm font-semibold"
        >
          Get Number
        </button>

        {isOwner && (
          <button
            onClick={handleDeleteBatch}
            className="px-3 py-2 rounded-lg bg-rose-600 text-sm font-semibold"
          >
            Delete Batch
          </button>
        )}
      </div>

      {isOwner && (
        <div className="space-y-3">
          <div className="rounded-2xl bg-[#111c33] border border-slate-700 p-4 space-y-2">
            <div className="text-xs font-bold uppercase text-amber-300">
              Added Numbers / Services ON / OFF
            </div>
            <div className="flex flex-wrap gap-1.5">
              {Array.from(
                new Set([
                  ...serviceList,
                  ...disabledServices.map((x) => String(x).toUpperCase()),
                ])
              ).map((svc) => {
                const isOff = disabledServices.includes(svc);
                return (
                  <button
                    key={svc}
                    onClick={async () => {
                      const next = isOff
                        ? disabledServices.filter((x) => x !== svc)
                        : [...disabledServices, svc];
                      setDisabledServices(next);
                      await apiPost("/owner/config", { disabled_services: next });
                      loadAll();
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                      isOff
                        ? "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                        : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                    }`}
                  >
                    {svc} ({isOff ? "OFF" : "ON"})
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl bg-[#111c33] border border-slate-700 p-4 space-y-2">
            <div className="text-xs font-bold uppercase text-sky-300">
              Countries ON / OFF
            </div>
            <div className="flex gap-2">
              <input
                value={countryFilter}
                onChange={(e) => setCountryFilter(e.target.value)}
                placeholder="Country or prefix e.g. ITALY / 966"
                className="flex-1 px-3 py-2 rounded-lg bg-[#0b1324] border border-slate-700 text-sm"
              />
              <button
                onClick={handleDeleteCountry}
                className="px-3 py-2 rounded-lg bg-amber-600 text-sm font-semibold"
              >
                Remove
              </button>
            </div>
            <div className="text-xs text-slate-400">
              Disabled: {disabledCountries.join(", ") || "None"}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
