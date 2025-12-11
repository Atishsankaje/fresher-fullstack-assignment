const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const db = require('./db');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Initialize DB and sample data
db.init();

// GET /courses - list all courses with enrolled info
app.get('/courses', async (req, res) => {
  try {
    const courses = await db.getCoursesWithEnrollment();
    res.json({ success: true, data: courses });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// POST /courses/:courseId/enroll - enroll a user (simplified: single user)
app.post('/courses/:courseId/enroll', async (req, res) => {
  try {
    const courseId = parseInt(req.params.courseId, 10);
    if (isNaN(courseId)) return res.status(400).json({ success:false, error: 'Invalid course id' });

    // For this assignment we assume a single user. You may accept username in body if needed.
    const enrolled = await db.enrollInCourse(courseId);
    if (!enrolled) {
      return res.status(404).json({ success: false, error: 'Course not found or already enrolled' });
    }
    res.json({ success: true, courseId, enrolled: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));
