const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = path.join(__dirname, 'data.sqlite');

function init() {
  const db = new sqlite3.Database(DB_PATH);
  db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS courses (
      id INTEGER PRIMARY KEY,
      title TEXT,
      description TEXT
    )`);
    db.run(`CREATE TABLE IF NOT EXISTS enrollments (
      id INTEGER PRIMARY KEY,
      course_id INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(course_id)
    )`);

    // Insert sample courses if empty
    db.get("SELECT COUNT(*) as count FROM courses", (err, row) => {
      if (row && row.count === 0) {
        const stmt = db.prepare("INSERT INTO courses (title, description) VALUES (?, ?)");
        const sample = [
          ["Intro to Web Development", "Learn HTML, CSS, and basic JS."],
          ["React Fundamentals", "Build modern UIs using React and hooks."],
          ["Backend with Node.js", "Learn Express, REST APIs and databases."],
          ["Full Stack Project", "Build and deploy a full stack application."]
        ];
        sample.forEach(s => stmt.run(s[0], s[1]));
        stmt.finalize();
      }
    });
  });
}

function getDB() {
  return new sqlite3.Database(DB_PATH);
}

function getCoursesWithEnrollment() {
  return new Promise((resolve, reject) => {
    const db = getDB();
    const query = `
      SELECT c.id, c.title, c.description,
             CASE WHEN e.id IS NOT NULL THEN 1 ELSE 0 END as enrolled
      FROM courses c
      LEFT JOIN enrollments e ON c.id = e.course_id
      ORDER BY c.id
    `;
    db.all(query, [], (err, rows) => {
      db.close();
      if (err) return reject(err);
      resolve(rows);
    });
  });
}

function enrollInCourse(courseId) {
  return new Promise((resolve, reject) => {
    const db = getDB();
    // Check if course exists
    db.get("SELECT id FROM courses WHERE id = ?", [courseId], (err, course) => {
      if (err) { db.close(); return reject(err); }
      if (!course) { db.close(); return resolve(false); }

      // Try insert into enrollments (UNIQUE constraint prevents duplicate)
      db.run("INSERT OR IGNORE INTO enrollments (course_id) VALUES (?)", [courseId], function(err) {
        db.close();
        if (err) return reject(err);
        // `this.changes` is 1 if inserted, 0 if already existed
        resolve(this.changes === 1);
      });
    });
  });
}

module.exports = { init, getCoursesWithEnrollment, enrollInCourse };
