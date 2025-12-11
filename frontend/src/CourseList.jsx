import React, { useEffect, useState } from 'react';
import { fetchCourses, enrollCourse } from './api';

export default function CourseList() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(null); // id: enrolling

  useEffect(() => {
    loadCourses();
  }, []);

  async function loadCourses() {
    setLoading(true);
    try {
      const data = await fetchCourses();
      setCourses(data);
      // store enrolled ids in localStorage for faster UI
      const enrolledIds = data.filter(c => c.enrolled === 1).map(c => c.id);
      localStorage.setItem('enrolled', JSON.stringify(enrolledIds));
    } catch (err) {
      console.error(err);
      alert('Failed to load courses');
    } finally {
      setLoading(false);
    }
  }

  async function handleEnroll(courseId) {
    setEnrolling(courseId);
    try {
      await enrollCourse(courseId);
      // update local state
      setCourses(prev => prev.map(c => c.id === courseId ? { ...c, enrolled: 1 } : c));
      // update localStorage
      const stored = JSON.parse(localStorage.getItem('enrolled') || "[]");
      if (!stored.includes(courseId)) {
        stored.push(courseId);
        localStorage.setItem('enrolled', JSON.stringify(stored));
      }
    } catch (err) {
      console.error(err);
      alert('Failed to enroll: ' + err.message);
    } finally {
      setEnrolling(null);
    }
  }

  if (loading) return <div>Loading courses...</div>;

  return (
    <div className="course-list">
      {courses.map(course => (
        <div className="card" key={course.id}>
          <h3>{course.title}</h3>
          <p>{course.description}</p>
          {course.enrolled === 1 ? (
            <div className="badge">Enrolled</div>
          ) : (
            <button
              onClick={() => handleEnroll(course.id)}
              disabled={enrolling === course.id}
            >
              {enrolling === course.id ? 'Enrolling...' : 'Enroll'}
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
