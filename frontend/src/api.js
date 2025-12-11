const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000';

export async function fetchCourses() {
  const res = await fetch(`${API_BASE}/courses`);
  const json = await res.json();
  if (!json.success) throw new Error(json.error || 'Failed to fetch');
  return json.data;
}

export async function enrollCourse(courseId) {
  const res = await fetch(`${API_BASE}/courses/${courseId}/enroll`, { method: 'POST' });
  const json = await res.json();
  if (!json.success) throw new Error(json.error || 'Failed to enroll');
  return json;
}
