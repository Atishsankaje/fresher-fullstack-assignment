
import React from 'react';
import CourseList from './CourseList';
import './App.css';

function App() {
  return (
    <div className="app">
      <header>
        <h1>Course List & Enrollment</h1>
        <p>Simple full-stack assignment demo</p>
      </header>
      <main>
        <CourseList />
      </main>
    </div>
  );
}

export default App;
