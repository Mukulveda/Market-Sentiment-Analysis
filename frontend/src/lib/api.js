// src/lib/api.js
const base =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_BASE) ||
  "http://localhost:8000/api";

/* ---------- Per-symbol endpoints ---------- */

export const getSentiment = (symbol, window = "7d") =>
  fetch(
    `${base}/sentiment/${encodeURIComponent(symbol)}?window=${encodeURIComponent(window)}`
  ).then((r) => r.json());

export const getNews = (symbol, window = "7d", page = 1, pageSize = 50) =>
  fetch(
    `${base}/news/${encodeURIComponent(symbol)}?window=${encodeURIComponent(
      window
    )}&page=${page}&pageSize=${pageSize}`
  ).then((r) => r.json());

export const getReco = (symbol, window = "7d") =>
  fetch(
    `${base}/reco/${encodeURIComponent(symbol)}?window=${encodeURIComponent(window)}`
  ).then((r) => r.json());

/** Word cloud — supports string window OR object { days, window } */
export const getWordcloud = (symbol, opts = { days: 15 }) => {
  const params = new URLSearchParams();
  if (typeof opts === "string") {
    params.set("window", opts);
  } else if (opts && typeof opts === "object") {
    if (opts.window) params.set("window", String(opts.window));
    if (opts.days) params.set("days", String(opts.days));
  }
  return fetch(`${base}/wordcloud/${encodeURIComponent(symbol)}?${params.toString()}`)
    .then((r) => r.json());
};

/** ✅ NEW: daily sentiment timeseries for the line chart */
export const getTimeseries = (symbol, opts = { window: "30d", tz: "UTC" }) => {
  const params = new URLSearchParams();
  if (typeof opts === "string") {
    params.set("window", opts);
  } else if (opts && typeof opts === "object") {
    if (opts.window) params.set("window", String(opts.window));
    if (opts.days) params.set("days", String(opts.days));
    if (opts.tz) params.set("tz", String(opts.tz));
  }
  return fetch(`${base}/timeseries/${encodeURIComponent(symbol)}?${params.toString()}`)
    .then((r) => r.json());
};

export const quickIngest = (symbol, days = 365) =>
  fetch(
    `${base}/ingest/${encodeURIComponent(symbol)}?days=${encodeURIComponent(days)}`
  ).then((r) => r.json());

export const quickIngestAll = async (symbols = [], days = 365) => {
  const jobs = symbols.map((s) => quickIngest(s, days));
  return Promise.allSettled(jobs);
};

/* ---------- Overview ---------- */
/* Supports array/string or options object.
   Always forwards feed & feedLimit so we can show 20 on search. */
export function getOverview(
  arg = [],
  windowOrOpts = "3d",
  limit = 5,
  feed = "all",
  feedLimit = 15
) {
  const params = new URLSearchParams();

  if (Array.isArray(arg) || typeof arg === "string") {
    const symbols = Array.isArray(arg)
      ? arg
      : String(arg).split(/[,\s]+/).map((s) => s.trim()).filter(Boolean);

    if (symbols.length) params.set("symbols", symbols.join(","));
    params.set("window", windowOrOpts || "3d");

    params.set("limit", String(limit));
    params.set("feed", feed);
    params.set("feedLimit", String(feedLimit));
  } else {
    const {
      symbols = [],
      window = "3d",
      limit: lim = 5,
      feed: f = "all",
      feedLimit: fl = 15,
    } = arg || {};

    if (symbols.length) params.set("symbols", symbols.join(","));
    params.set("window", window);
    params.set("limit", String(lim));
    params.set("feed", f);
    params.set("feedLimit", String(fl));
  }

  const url = `${base.replace(/\/$/, "")}/overview?${params.toString()}`;
  return fetch(url).then((r) => r.json());
}

/* ---------- Symbol search (typeahead) ---------- */
export const searchSymbols = (q, exchange = "US") =>
  fetch(
    `${base}/symbols?q=${encodeURIComponent(q)}&exchange=${encodeURIComponent(exchange)}`
  ).then((r) => r.json());

export const syncSymbols = (exchange = "US") =>
  fetch(`${base}/symbols/sync?exchange=${encodeURIComponent(exchange)}`, {
    method: "POST",
  }).then((r) => r.json());
