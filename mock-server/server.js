/**
 * Mock server Movies API (pengganti lokal untuk endpoint Beeceptor).
 *
 * Meniru perilaku CRUD Beeceptor:
 *   GET    /api/movies       -> 200, array semua movie
 *   GET    /api/movies/:id   -> 200, satu movie | 404 jika tidak ada
 *   POST   /api/movies       -> 200, movie baru + id
 *   PUT    /api/movies/:id   -> 200, movie yang diperbarui | 404
 *   PATCH  /api/movies/:id   -> 200, movie yang diperbarui sebagian | 404
 *   DELETE /api/movies/:id   -> 200, { "success": true } | 404
 *
 * Tidak butuh dependency apa pun (hanya modul bawaan Node.js).
 * Jalankan: node mock-server/server.js   (default port 3000, ubah dengan PORT=xxxx)
 */
const http = require("http");
const crypto = require("crypto");

const PORT = Number(process.env.PORT) || 3000;
const movies = new Map();

// Satu data awal supaya GET /api/movies tidak kosong saat pertama kali dijalankan
const seedId = crypto.randomBytes(10).toString("hex");
movies.set(seedId, {
  title: "Interstellar",
  director: "Christopher Nolan",
  genre: "Science Fiction",
  releaseYear: 2014,
  rating: 8.7,
  id: seedId,
});

function send(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(payload),
    "Access-Control-Allow-Origin": "*",
  });
  res.end(payload);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (chunk) => (data += chunk));
    req.on("end", () => {
      if (!data) return resolve({});
      try {
        resolve(JSON.parse(data));
      } catch (e) {
        reject(new Error("Body bukan JSON yang valid"));
      }
    });
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, `http://localhost:${PORT}`);
  const match = pathname.match(/^\/api\/movies\/?([^/]*)$/);
  const started = Date.now();
  res.on("finish", () =>
    console.log(`${req.method} ${pathname} -> ${res.statusCode} (${Date.now() - started} ms)`)
  );

  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    });
    return res.end();
  }
  if (!match) return send(res, 404, { error: "Endpoint not found" });

  const id = decodeURIComponent(match[1] || "");
  try {
    if (!id) {
      if (req.method === "GET") return send(res, 200, [...movies.values()]);
      if (req.method === "POST") {
        const body = await readBody(req);
        const newId = crypto.randomBytes(10).toString("hex");
        const movie = { ...body, id: newId };
        movies.set(newId, movie);
        return send(res, 200, movie);
      }
      return send(res, 405, { error: "Method not allowed" });
    }

    if (!movies.has(id)) return send(res, 404, { error: `Movie with id '${id}' not found` });

    switch (req.method) {
      case "GET":
        return send(res, 200, movies.get(id));
      case "PUT": {
        const body = await readBody(req);
        const movie = { ...body, id };
        movies.set(id, movie);
        return send(res, 200, movie);
      }
      case "PATCH": {
        const body = await readBody(req);
        const movie = { ...movies.get(id), ...body, id };
        movies.set(id, movie);
        return send(res, 200, movie);
      }
      case "DELETE":
        movies.delete(id);
        return send(res, 200, { success: true });
      default:
        return send(res, 405, { error: "Method not allowed" });
    }
  } catch (err) {
    return send(res, 400, { error: err.message });
  }
});

server.listen(PORT, () => {
  console.log(`Mock Movies API berjalan di http://localhost:${PORT}/api/movies`);
});
