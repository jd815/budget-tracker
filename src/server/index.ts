import express from "express";
import { parseBankCsv } from "./csv.js";
import { DISPLAY_CURRENCIES } from "../shared/currency.js";
import { addPot, addRule, addTransactions, deletePot, deleteRule, getRates, getRules, loadDb, moveRule, neededCurrencies, saveRates, setCategory, setCategoryMapping, updatePot, updateRule } from "./db.js";
import { fetchRates } from "./rates.js";

const app = express();

app.get("/api/transactions", async (_req, res) => {
  res.json((await loadDb()).transactions);
});

app.get("/api/rules", async (_req, res) => {
  res.json(await getRules());
});

app.patch("/api/transactions/:id", express.json(), async (req, res) => {
  try {
    const raw = (req.body as { category?: unknown })?.category;
    if (raw !== null && (typeof raw !== "string" || !raw.trim() || raw.length > 60)) {
      throw new Error("category must be a non-empty string (max 60 chars), or null to reset");
    }
    res.json(await setCategory(String(req.params.id), raw === null ? null : (raw as string).trim()));
  } catch (e) {
    res.status(400).json({ error: (e as Error).message });
  }
});

const body = (req: express.Request) => (req.body ?? {}) as Record<string, unknown>;
const handle = (fn: (req: express.Request) => Promise<unknown>): express.RequestHandler => async (req, res) => {
  try {
    res.json(await fn(req));
  } catch (e) {
    res.status(400).json({ error: (e as Error).message });
  }
};

app.get("/api/rates", async (_req, res) => {
  res.json(await getRates());
});

app.post("/api/rates/refresh", async (_req, res) => {
  try {
    res.json(await saveRates(await fetchRates(await neededCurrencies(DISPLAY_CURRENCIES))));
  } catch (e) {
    res.status(502).json({ error: (e as Error).message });
  }
});

app.post("/api/rules", express.json(), handle((req) => addRule(body(req))));
app.patch("/api/rules/:id", express.json(), handle((req) => updateRule(String(req.params.id), body(req))));
app.delete("/api/rules/:id", handle((req) => deleteRule(String(req.params.id))));
app.post("/api/rules/:id/move", express.json(), handle((req) => moveRule(String(req.params.id), body(req).direction)));

app.post("/api/savings", express.json(), handle((req) => addPot(body(req))));
app.patch("/api/savings/:id", express.json(), handle((req) => updatePot(String(req.params.id), body(req))));
app.delete("/api/savings/:id", handle((req) => deletePot(String(req.params.id))));

app.put("/api/category-map", express.json(), async (req, res) => {
  try {
    const { source, bankCategory, category } = (req.body ?? {}) as Record<string, unknown>;
    const ok = (v: unknown): v is string => typeof v === "string" && v.trim() !== "" && v.length <= 60;
    if (!ok(source) || !ok(bankCategory) || !ok(category)) {
      throw new Error("source, bankCategory and category must be non-empty strings (max 60 chars)");
    }
    res.json(await setCategoryMapping({ source, bankCategory, category: category.trim() }));
  } catch (e) {
    res.status(400).json({ error: (e as Error).message });
  }
});

app.post("/api/import", express.raw({ type: () => true, limit: "10mb" }), async (req, res) => {
  try {
    if (!Buffer.isBuffer(req.body) || req.body.length === 0) throw new Error("Empty upload");
    res.json(await addTransactions(parseBankCsv(req.body)));
  } catch (e) {
    res.status(400).json({ error: (e as Error).message });
  }
});

const port = Number(process.env.PORT ?? 3001);
app.listen(port, "127.0.0.1", () => console.log(`API listening on http://localhost:${port}`));
