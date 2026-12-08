const express = require("express");
const router = express.Router();

const API_URL = process.env.API_URL || "http://localhost:3001/api";

// In-memory session store (keyed by sessionId)
const sessions = new Map();

async function fetchJSON(url, options = {}) {
  const res = await fetch(url, options);
  const text = await res.text();
  try { return { ok: res.ok, status: res.status, data: JSON.parse(text) }; }
  catch { return { ok: res.ok, status: res.status, data: text }; }
}

function authHeaders(token) {
  return { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) };
}

function formatArticle(a) {
  return `• [${a._id || a.id}] ${a.designation} — ${a.prix} DT (stock: ${a.qtestock}, ref: ${a.reference})`;
}
function formatCat(c) { return `• [${c._id || c.id}] ${c.nomcategorie || c.nomscategorie}`; }

function detectIntent(msg) {
  const m = msg.toLowerCase();
  if (m.match(/crée|créer|ajoute|ajouter|create|add|nouveau|nouvelle/)) {
    if (m.match(/sous.cat|scategor/)) return "create_scategorie";
    if (m.match(/catégorie|categorie|category/)) return "create_categorie";
    return "create_article";
  }
  if (m.match(/modifie|modifier|update|change|met à jour/)) {
    if (m.match(/sous.cat|scategor/)) return "update_scategorie";
    if (m.match(/catégorie|categorie|category/)) return "update_categorie";
    return "update_article";
  }
  if (m.match(/supprime|supprimer|delete|remove/)) {
    if (m.match(/sous.cat|scategor/)) return "delete_scategorie";
    if (m.match(/catégorie|categorie|category/)) return "delete_categorie";
    return "delete_article";
  }
  if (m.match(/sous.cat|scategor/)) return "list_scategories";
  if (m.match(/catégorie|categorie|category/)) return "list_categories";
  if (m.match(/marque|brand/)) return "list_marques";
  if (m.match(/stat|statistique|dashboard|bilan/)) return "stats";
  if (m.match(/stock faible|rupture|low stock/)) return "low_stock";
  if (m.match(/cherche|search|trouve|find/)) return "search";
  if (m.match(/article|produit|liste|catalogue/)) return "list_articles";
  if (m.match(/annule|cancel|stop|quitte/)) return "cancel";
  if (m.match(/bonjour|salut|hello|hi|aide|help/)) return "greet";
  return "unknown";
}

function extractId(msg) {
  const match = msg.match(/\[([a-f0-9]{24})\]|([a-f0-9]{24})/i);
  return match ? (match[1] || match[2]) : null;
}

// ── Article wizard steps ──────────────────────────────────────
const ARTICLE_STEPS = [
  { key: "designation",  ask: "📝 What is the article **designation** (name)?" },
  { key: "reference",    ask: "🔖 What is the **reference** code? (e.g. REF-001)" },
  { key: "marque",       ask: "🏷 What is the **brand** (marque)?" },
  { key: "prix",         ask: "💰 What is the **price** (in DT)?" },
  { key: "qtestock",     ask: "📦 What is the **stock quantity**?" },
  { key: "scategorieID", ask: "🗂 Choose a **subcategory** — I'll show you the list:" },
  { key: "imageart",     ask: "🖼 Enter an **image URL** (or type 'skip' to leave empty):" },
];

const CATEGORIE_STEPS = [
  { key: "nomcategorie",    ask: "📝 What is the **category name**?" },
  { key: "imagecategorie",  ask: "🖼 Enter an **image URL** (or type 'skip'):" },
];

const SCATEGORIE_STEPS = [
  { key: "nomscategorie", ask: "📝 What is the **subcategory name**?" },
  { key: "categorieID",   ask: "🗂 Choose a **parent category** — I'll show you the list:" },
  { key: "imagescategorie", ask: "🖼 Enter an **image URL** (or type 'skip'):" },
];

async function getScategoriesList() {
  const { data } = await fetchJSON(`${API_URL}/scategories`);
  return data.map((s, i) => `${i + 1}. ${s.nomscategorie} [${s._id}]`).join("\n");
}

async function getCategoriesList() {
  const { data } = await fetchJSON(`${API_URL}/categories`);
  return data.map((c, i) => `${i + 1}. ${c.nomcategorie} [${c._id}]`).join("\n");
}

async function resolveScategorieChoice(input) {
  const { data } = await fetchJSON(`${API_URL}/scategories`);
  const num = parseInt(input);
  if (!isNaN(num) && data[num - 1]) return data[num - 1]._id;
  const id = extractId(input);
  if (id) return id;
  const found = data.find((s) => s.nomscategorie.toLowerCase().includes(input.toLowerCase()));
  return found ? found._id : null;
}

async function resolveCategorieChoice(input) {
  const { data } = await fetchJSON(`${API_URL}/categories`);
  const num = parseInt(input);
  if (!isNaN(num) && data[num - 1]) return data[num - 1]._id;
  const id = extractId(input);
  if (id) return id;
  const found = data.find((c) => c.nomcategorie.toLowerCase().includes(input.toLowerCase()));
  return found ? found._id : null;
}

// POST /api/chat
router.post("/", async (req, res) => {
  const { message, token, sessionId } = req.body;
  if (!message) return res.status(400).json({ reply: "Please send a message." });

  const sid = sessionId || "default";
  const session = sessions.get(sid) || {};

  // ── Cancel wizard ──
  if (detectIntent(message) === "cancel" && session.wizard) {
    sessions.delete(sid);
    return res.json({ reply: "❌ Operation cancelled.", session: null });
  }

  // ── Continue wizard ──
  if (session.wizard) {
    const { wizard, step, data, updateId } = session;
    const steps = wizard === "create_article" || wizard === "update_article" ? ARTICLE_STEPS
      : wizard === "create_categorie" || wizard === "update_categorie" ? CATEGORIE_STEPS
      : SCATEGORIE_STEPS;

    const currentStep = steps[step];
    let value = message.trim();

    // Handle skip
    if (value.toLowerCase() === "skip") value = "";

    // Resolve list choices for ID fields
    if (currentStep.key === "scategorieID") {
      const resolved = await resolveScategorieChoice(value);
      if (!resolved) {
        const list = await getScategoriesList();
        return res.json({ reply: `❓ Couldn't find that subcategory. Please pick a number or paste the ID:\n${list}`, sessionId: sid });
      }
      value = resolved;
    }
    if (currentStep.key === "categorieID") {
      const resolved = await resolveCategorieChoice(value);
      if (!resolved) {
        const list = await getCategoriesList();
        return res.json({ reply: `❓ Couldn't find that category. Please pick a number or paste the ID:\n${list}`, sessionId: sid });
      }
      value = resolved;
    }

    // Validate numeric fields
    if (["prix", "qtestock"].includes(currentStep.key)) {
      const num = parseFloat(value);
      if (isNaN(num)) return res.json({ reply: `⚠️ Please enter a valid number for ${currentStep.key}.`, sessionId: sid });
      value = num;
    }

    data[currentStep.key] = value;
    const nextStep = step + 1;

    // More steps?
    if (nextStep < steps.length) {
      sessions.set(sid, { ...session, step: nextStep, data });
      const next = steps[nextStep];

      // Show list for ID fields
      if (next.key === "scategorieID") {
        const list = await getScategoriesList();
        return res.json({ reply: `${next.ask}\n\n${list}\n\nType the number or paste the ID.`, sessionId: sid });
      }
      if (next.key === "categorieID") {
        const list = await getCategoriesList();
        return res.json({ reply: `${next.ask}\n\n${list}\n\nType the number or paste the ID.`, sessionId: sid });
      }
      return res.json({ reply: next.ask, sessionId: sid });
    }

    // All steps done — submit
    sessions.delete(sid);
    const headers = authHeaders(token);

    // Filter out empty optional fields
    const payload = Object.fromEntries(Object.entries(data).filter(([, v]) => v !== ""));

    if (wizard === "create_article") {
      const { ok, data: result } = await fetchJSON(`${API_URL}/articles`, { method: "POST", headers, body: JSON.stringify(payload) });
      return res.json({ reply: ok ? `✅ Article created!\n${formatArticle(result)}` : `❌ Error: ${result.message}`, session: null });
    }
    if (wizard === "update_article") {
      const { ok, data: result } = await fetchJSON(`${API_URL}/articles/${updateId}`, { method: "PUT", headers, body: JSON.stringify(payload) });
      return res.json({ reply: ok ? `✅ Article updated!\n${formatArticle(result)}` : `❌ Error: ${result.message}`, session: null });
    }
    if (wizard === "create_categorie") {
      const { ok, data: result } = await fetchJSON(`${API_URL}/categories`, { method: "POST", headers, body: JSON.stringify(payload) });
      return res.json({ reply: ok ? `✅ Category created: **${result.nomcategorie}** [${result._id}]` : `❌ Error: ${result.message}`, session: null });
    }
    if (wizard === "update_categorie") {
      const { ok, data: result } = await fetchJSON(`${API_URL}/categories/${updateId}`, { method: "PUT", headers, body: JSON.stringify(payload) });
      return res.json({ reply: ok ? `✅ Category updated: **${result.nomcategorie}**` : `❌ Error: ${result.message}`, session: null });
    }
    if (wizard === "create_scategorie") {
      const { ok, data: result } = await fetchJSON(`${API_URL}/scategories`, { method: "POST", headers, body: JSON.stringify(payload) });
      return res.json({ reply: ok ? `✅ Subcategory created: **${result.nomscategorie}** [${result._id}]` : `❌ Error: ${result.message}`, session: null });
    }
    if (wizard === "update_scategorie") {
      const { ok, data: result } = await fetchJSON(`${API_URL}/scategories/${updateId}`, { method: "PUT", headers, body: JSON.stringify(payload) });
      return res.json({ reply: ok ? `✅ Subcategory updated: **${result.nomscategorie}**` : `❌ Error: ${result.message}`, session: null });
    }
  }

  // ── New intent ──
  const intent = detectIntent(message);
  const headers = authHeaders(token);

  try {
    if (intent === "greet") {
      const adminHelp = token ? "\n\n🔐 **Admin commands:**\n• add article\n• add category\n• add subcategory\n• update article\n• delete article [id]\n• show articles / stats / low stock" : "";
      return res.json({ reply: `👋 Hi! I'm your shop assistant.${adminHelp}` });
    }

    if (intent === "list_articles") {
      const { data } = await fetchJSON(`${API_URL}/articles`);
      if (!data.length) return res.json({ reply: "No articles found." });
      const lines = data.slice(0, 10).map(formatArticle).join("\n");
      return res.json({ reply: `📦 **Articles** (${data.length} total):\n${lines}${data.length > 10 ? `\n…and ${data.length - 10} more.` : ""}` });
    }

    if (intent === "list_categories") {
      const { data } = await fetchJSON(`${API_URL}/categories`);
      return res.json({ reply: `🗂 **Categories**:\n${data.map(formatCat).join("\n")}` });
    }

    if (intent === "list_scategories") {
      const { data } = await fetchJSON(`${API_URL}/scategories`);
      return res.json({ reply: `📁 **Subcategories**:\n${data.map(formatCat).join("\n")}` });
    }

    if (intent === "list_marques") {
      const { data } = await fetchJSON(`${API_URL}/articles/marques`);
      return res.json({ reply: `🏷 **Brands**:\n${data.map((m) => `• ${m}`).join("\n")}` });
    }

    if (intent === "stats") {
      const [r1, r2] = await Promise.all([fetchJSON(`${API_URL}/articles`), fetchJSON(`${API_URL}/categories`)]);
      const articles = r1.data; const categories = r2.data;
      const valeur = articles.reduce((s, a) => s + (a.prix || 0) * (a.qtestock || 0), 0);
      const prixMoyen = articles.length ? (articles.reduce((s, a) => s + (a.prix || 0), 0) / articles.length).toFixed(2) : 0;
      const ruptures = articles.filter((a) => a.qtestock === 0).length;
      return res.json({ reply: `📊 **Statistics**:\n• Articles: ${articles.length}\n• Categories: ${categories.length}\n• Out of stock: ${ruptures}\n• Stock value: ${valeur.toFixed(2)} DT\n• Avg price: ${prixMoyen} DT` });
    }

    if (intent === "low_stock") {
      const { data } = await fetchJSON(`${API_URL}/articles`);
      const low = data.filter((a) => a.qtestock <= 5);
      if (!low.length) return res.json({ reply: "✅ All articles have sufficient stock." });
      return res.json({ reply: `⚠️ **Low stock** (≤5):\n${low.map(formatArticle).join("\n")}` });
    }

    if (intent === "search") {
      const kw = message.toLowerCase().replace(/cherche|search|trouve|find/g, "").trim();
      const { data } = await fetchJSON(`${API_URL}/articles`);
      const results = data.filter((a) =>
        a.designation?.toLowerCase().includes(kw) ||
        a.marque?.toLowerCase().includes(kw) ||
        a.reference?.toLowerCase().includes(kw)
      );
      if (!results.length) return res.json({ reply: `🔍 No results for "${kw}".` });
      return res.json({ reply: `🔍 **Results for "${kw}"**:\n${results.map(formatArticle).join("\n")}` });
    }

    // ── ADMIN: Start wizards ──
    if (!token) {
      if (["create_article","update_article","delete_article","create_categorie","update_categorie","delete_categorie","create_scategorie","update_scategorie","delete_scategorie"].includes(intent)) {
        return res.json({ reply: "🔒 Admin access required." });
      }
    }

    if (intent === "create_article") {
      sessions.set(sid, { wizard: "create_article", step: 0, data: {} });
      return res.json({ reply: `🆕 Let's add a new article! (type 'cancel' anytime)\n\n${ARTICLE_STEPS[0].ask}`, sessionId: sid });
    }

    if (intent === "update_article") {
      const id = extractId(message);
      if (!id) {
        const { data } = await fetchJSON(`${API_URL}/articles`);
        const list = data.slice(0, 15).map(formatArticle).join("\n");
        return res.json({ reply: `✏️ Which article do you want to update?\nPaste the ID from the list below:\n\n${list}`, sessionId: sid, awaitingId: "update_article" });
      }
      sessions.set(sid, { wizard: "update_article", step: 0, data: {}, updateId: id });
      return res.json({ reply: `✏️ Updating article [${id}]\n\n${ARTICLE_STEPS[0].ask}\n(type 'skip' to keep current value)`, sessionId: sid });
    }

    if (intent === "delete_article") {
      if (!token) return res.json({ reply: "🔒 Admin access required." });
      const id = extractId(message);
      if (!id) {
        const { data } = await fetchJSON(`${API_URL}/articles`);
        const list = data.slice(0, 15).map(formatArticle).join("\n");
        return res.json({ reply: `🗑 Which article do you want to delete?\nPaste the ID:\n\n${list}` });
      }
      const { ok, data: result } = await fetchJSON(`${API_URL}/articles/${id}`, { method: "DELETE", headers });
      return res.json({ reply: ok ? "✅ Article deleted successfully." : `❌ Error: ${result?.message}` });
    }

    if (intent === "create_categorie") {
      sessions.set(sid, { wizard: "create_categorie", step: 0, data: {} });
      return res.json({ reply: `🆕 Let's add a new category!\n\n${CATEGORIE_STEPS[0].ask}`, sessionId: sid });
    }

    if (intent === "update_categorie") {
      const id = extractId(message);
      if (!id) {
        const { data } = await fetchJSON(`${API_URL}/categories`);
        return res.json({ reply: `✏️ Which category? Paste the ID:\n\n${data.map(formatCat).join("\n")}` });
      }
      sessions.set(sid, { wizard: "update_categorie", step: 0, data: {}, updateId: id });
      return res.json({ reply: `✏️ Updating category [${id}]\n\n${CATEGORIE_STEPS[0].ask}\n(type 'skip' to keep current value)`, sessionId: sid });
    }

    if (intent === "delete_categorie") {
      const id = extractId(message);
      if (!id) {
        const { data } = await fetchJSON(`${API_URL}/categories`);
        return res.json({ reply: `🗑 Which category to delete? Paste the ID:\n\n${data.map(formatCat).join("\n")}` });
      }
      const { ok, data: result } = await fetchJSON(`${API_URL}/categories/${id}`, { method: "DELETE", headers });
      return res.json({ reply: ok ? "✅ Category deleted." : `❌ Error: ${result?.message}` });
    }

    if (intent === "create_scategorie") {
      sessions.set(sid, { wizard: "create_scategorie", step: 0, data: {} });
      return res.json({ reply: `🆕 Let's add a new subcategory!\n\n${SCATEGORIE_STEPS[0].ask}`, sessionId: sid });
    }

    if (intent === "update_scategorie") {
      const id = extractId(message);
      if (!id) {
        const { data } = await fetchJSON(`${API_URL}/scategories`);
        return res.json({ reply: `✏️ Which subcategory? Paste the ID:\n\n${data.map(formatCat).join("\n")}` });
      }
      sessions.set(sid, { wizard: "update_scategorie", step: 0, data: {}, updateId: id });
      return res.json({ reply: `✏️ Updating subcategory [${id}]\n\n${SCATEGORIE_STEPS[0].ask}\n(type 'skip' to keep current value)`, sessionId: sid });
    }

    if (intent === "delete_scategorie") {
      const id = extractId(message);
      if (!id) {
        const { data } = await fetchJSON(`${API_URL}/scategories`);
        return res.json({ reply: `🗑 Which subcategory to delete? Paste the ID:\n\n${data.map(formatCat).join("\n")}` });
      }
      const { ok, data: result } = await fetchJSON(`${API_URL}/scategories/${id}`, { method: "DELETE", headers });
      return res.json({ reply: ok ? "✅ Subcategory deleted." : `❌ Error: ${result?.message}` });
    }

    return res.json({ reply: "🤔 I didn't understand. Try: articles, categories, stats, low stock, add article, update article, delete article…" });
  } catch (err) {
    console.error("Chat error:", err.message);
    res.status(500).json({ reply: "Sorry, something went wrong." });
  }
});

module.exports = router;
