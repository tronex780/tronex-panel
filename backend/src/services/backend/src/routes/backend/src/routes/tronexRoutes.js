import express from "express";
import {
  readJson,
  writeJson,
  deleteCustomBatch,
  deleteCustomCountryNumbers,
} from "../services/tronexEngine.js";

const router = express.Router();

router.get("/dashboard", (req, res) => {
  const cfg = readJson("config");
  const pool = readJson("customNumbers");
  res.json({
    ok: true,
    services: Object.keys(pool.services || {}),
    disabledCountries: cfg.disabled_countries || [],
    disabledServices: cfg.disabled_services || [],
    config: {
      disabled_countries: cfg.disabled_countries || [],
      disabled_services: cfg.disabled_services || [],
    },
  });
});

router.post("/owner/config", (req, res) => {
  const cfg = readJson("config");
  const nextCfg = {
    ...cfg,
    disabled_countries: Array.isArray(req.body?.disabled_countries)
      ? req.body.disabled_countries
      : cfg.disabled_countries || [],
    disabled_services: Array.isArray(req.body?.disabled_services)
      ? req.body.disabled_services
      : cfg.disabled_services || [],
  };
  writeJson("config", nextCfg);
  res.json({ ok: true, config: nextCfg });
});

router.post("/owner/numbers/delete-batch", (req, res) => {
  const { service, batch = "DEFAULT" } = req.body || {};
  deleteCustomBatch(service, batch);
  res.json({ ok: true, message: "Batch deleted." });
});

router.post("/owner/numbers/delete-country", (req, res) => {
  const { service, filter } = req.body || {};
  const removed = deleteCustomCountryNumbers(service, filter);
  res.json({ ok: true, removed });
});

router.post("/number/assign", (req, res) => {
  res.json({ ok: true, message: "Number assigned" });
});

export default router;
