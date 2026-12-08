# Ecommerce MERN

Full-stack ecommerce sample with a React/Vite frontend and an Express/Mongoose API backed by MongoDB.

## Backend

```bash
cd backend
cp .env.example .env
npm install
npm start
```

Set `MONGODB_URI` in `backend/.env` to your MongoDB connection string. The backend also accepts the existing `dbbase` variable as a fallback. For a local MongoDB server, use `mongodb://127.0.0.1:27017/dbcommerce`. For MongoDB Atlas, use the connection string from your Atlas cluster. The API listens on `PORT` (default `3001`).

Endpoints:

- `GET /api/health`
- `/api/categories`
- `/api/scategories`
- `/api/articles`
- MCP Streamable HTTP: `POST /mcp` (use an MCP client or the MCP Inspector to connect)

Set `API_URL` to the backend `/api` base URL for MCP tools; it defaults to `http://localhost:3001/api`. Opening `/mcp` directly in a browser sends a regular `GET`, which is not an MCP request and returns `405 Method Not Allowed`.

## Frontend

```bash
cd FrontEcomerce
cp .env.example .env
npm install
npm run dev
```

Set `VITE_API_URL` to the backend `/api` base URL.
