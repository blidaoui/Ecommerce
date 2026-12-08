const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const path = require("path");
const { passport } = require("./config/passport");
const { connectDatabase, mongoose } = require("./config/database");

dotenv.config({ path: require("node:path").resolve(__dirname, ".env") });

const app = express();
app.use(express.json());
app.use(cors({ origin: process.env.CORS_ORIGIN || "*" }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use(passport.initialize());

app.use((req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});

app.use("/api", async (req, res, next) => {
  try {
    await connectDatabase();
    next();
  } catch (error) {
    console.error("MongoDB request connection failed:", error.message);
    const unavailable = new Error("Database unavailable");
    unavailable.status = 503;
    next(unavailable);
  }
});

app.use("/api/auth", require("./routes/auth.route"));
app.use("/api/categories", require("./routes/categorie.route"));
app.use("/api/scategories", require("./routes/scategories.route"));
app.use("/api/articles", require("./routes/articles.route"));
app.use("/api/chat", require("./routes/chat.route"));

// ============================================================
// Serveur MCP : expose les services web sous forme de "tools"
// adresse : http://localhost:PORT/mcp
// ============================================================
const { McpServer } = require("@modelcontextprotocol/sdk/server/mcp.js");
const {
  StreamableHTTPServerTransport,
} = require("@modelcontextprotocol/sdk/server/streamableHttp.js");
// Import des fichiers qui contiennent les tools
const categorieTools = require("./mcp-server/tools/categorie.tools");
const scategorieTools = require("./mcp-server/tools/scategorie.tools");
const articleTools = require("./mcp-server/tools/article.tools");
const catalogueTools = require("./mcp-server/tools/catalogue.tools");
// Création du serveur MCP et ajout de toutes les tools
function createMcpServer() {
  const server = new McpServer({
    name: "ecommerce-mcp-server",
    version: "1.0.0",
  });
  categorieTools(server); // tools des catégories
  scategorieTools(server); // tools des sous-catégories
  articleTools(server); // tools des articles
  catalogueTools(server); // tools supplémentaires (recherche, stock, panier...)
  return server;
}
// Le transport Streamable HTTP est configuré sans session ni flux SSE.
app.get("/mcp", (req, res) => {
  res.set("Allow", "POST").status(405).json({
    message:
      "MCP endpoint is available to MCP clients via POST; do not open it as a web page.",
  });
});
app.post("/mcp", async (req, res) => {
  // Un nouveau serveur pour chaque requête (mode simple, sans session)
  const server = createMcpServer();
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
  });
  // Quand la réponse est envoyée, on ferme le serveur et le transport
  res.on("close", () => {
    transport.close();
    server.close();
  });
  await server.connect(transport);
  await transport.handleRequest(req, res, req.body);
});
app.get("/api/health", async (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({
    status: connected ? "ok" : "degraded",
    database: connected ? "connected" : "unavailable",
  });
});

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);

  if (error.code === 11000) {
    return res
      .status(409)
      .json({ message: "A resource with that value already exists" });
  }
  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({ message: error.message });
  }

  console.error(error);
  res.status(error.status || 500).json({
    message: error.status ? error.message : "Internal server error",
  });
});

if (require.main === module) {
  const PORT = Number(process.env.PORT) || 3001;

  const start = async () => {
    await connectDatabase();
    const server = app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });

    const shutdown = (signal) => {
      console.log(`${signal} received, shutting down`);
      server.close(async () => {
        await mongoose.disconnect();
        process.exit(0);
      });
    };

    process.once("SIGTERM", () => shutdown("SIGTERM"));
    process.once("SIGINT", () => shutdown("SIGINT"));
  };

  start().catch((error) => {
    console.error("Failed to start the API:", error.message);
    process.exitCode = 1;
  });
}

module.exports = app;
