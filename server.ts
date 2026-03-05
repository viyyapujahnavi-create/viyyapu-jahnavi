import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("math_portal.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    roll_number TEXT UNIQUE,
    section TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS progress (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER,
    topic_id TEXT,
    completed BOOLEAN DEFAULT 0,
    quiz_score INTEGER,
    last_accessed DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(student_id) REFERENCES students(id)
  );

  CREATE TABLE IF NOT EXISTS bookmarks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER,
    topic_id TEXT,
    FOREIGN KEY(student_id) REFERENCES students(id)
  );
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.post("/api/login", (req, res) => {
    const { rollNumber, section } = req.body;
    if (!rollNumber || !section) {
      return res.status(400).json({ error: "Roll number and section are required" });
    }

    let student = db.prepare("SELECT * FROM students WHERE roll_number = ?").get(rollNumber);
    if (!student) {
      const info = db.prepare("INSERT INTO students (roll_number, section) VALUES (?, ?)").run(rollNumber, section);
      student = { id: info.lastInsertRowid, roll_number: rollNumber, section };
    }

    res.json(student);
  });

  app.get("/api/progress/:studentId", (req, res) => {
    const { studentId } = req.params;
    const progress = db.prepare("SELECT * FROM progress WHERE student_id = ?").all(studentId);
    res.json(progress);
  });

  app.post("/api/progress", (req, res) => {
    const { studentId, topicId, completed, quizScore } = req.body;
    const existing = db.prepare("SELECT id FROM progress WHERE student_id = ? AND topic_id = ?").get(studentId, topicId);
    
    if (existing) {
      db.prepare("UPDATE progress SET completed = ?, quiz_score = ?, last_accessed = CURRENT_TIMESTAMP WHERE id = ?")
        .run(completed ? 1 : 0, quizScore, existing.id);
    } else {
      db.prepare("INSERT INTO progress (student_id, topic_id, completed, quiz_score) VALUES (?, ?, ?, ?)")
        .run(studentId, topicId, completed ? 1 : 0, quizScore);
    }
    res.json({ success: true });
  });

  app.get("/api/bookmarks/:studentId", (req, res) => {
    const { studentId } = req.params;
    const bookmarks = db.prepare("SELECT topic_id FROM bookmarks WHERE student_id = ?").all(studentId);
    res.json(bookmarks.map(b => b.topic_id));
  });

  app.post("/api/bookmarks/toggle", (req, res) => {
    const { studentId, topicId } = req.body;
    const existing = db.prepare("SELECT id FROM bookmarks WHERE student_id = ? AND topic_id = ?").get(studentId, topicId);
    
    if (existing) {
      db.prepare("DELETE FROM bookmarks WHERE id = ?").run(existing.id);
      res.json({ bookmarked: false });
    } else {
      db.prepare("INSERT INTO bookmarks (student_id, topic_id) VALUES (?, ?)").run(studentId, topicId);
      res.json({ bookmarked: true });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
