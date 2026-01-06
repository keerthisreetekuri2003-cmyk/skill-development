# SkillBridge Youth Portal

## Project Description
SkillBridge is a modern, responsive learning platform designed to improve youth employability. It features interactive courses, progress tracking, assessments, and certificate generation. 

**Note:** This demo runs purely in the browser using React and a mock service layer to simulate the Node.js/MySQL backend.

## Setup Instructions

1.  Ensure you have Node.js installed.
2.  Install dependencies (if running locally outside this preview):
    ```bash
    npm install react react-dom react-router-dom lucide-react recharts @google/genai
    ```
3.  Add your Gemini API Key in `services/geminiService.ts` or `.env` file for the AI Tutor feature.

## Backend Architecture (MySQL Schema)

Although this demo uses LocalStorage, the production version uses the following MySQL Schema:

```sql
-- Create Database
CREATE DATABASE skillbridge;
USE skillbridge;

-- Users Table
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('student', 'admin') DEFAULT 'student',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Courses Table
CREATE TABLE courses (
    course_id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    thumbnail_url VARCHAR(255),
    category VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Modules Table (Content)
CREATE TABLE modules (
    module_id INT AUTO_INCREMENT PRIMARY KEY,
    course_id INT,
    title VARCHAR(200),
    content TEXT, -- Markdown or HTML
    type ENUM('video', 'text', 'quiz'),
    video_url VARCHAR(255),
    FOREIGN KEY (course_id) REFERENCES courses(course_id)
);

-- Enrollments
CREATE TABLE enrollments (
    enrollment_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    course_id INT,
    enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (course_id) REFERENCES courses(course_id)
);

-- Progress
CREATE TABLE progress (
    progress_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    course_id INT,
    module_id INT,
    is_completed BOOLEAN DEFAULT FALSE,
    quiz_score DECIMAL(5,2),
    completed_at TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (course_id) REFERENCES courses(course_id),
    FOREIGN KEY (module_id) REFERENCES modules(module_id)
);
```

## API Endpoints (Node/Express Spec)

- `POST /api/auth/register` - Create user
- `POST /api/auth/login` - Return JWT
- `GET /api/courses` - List courses
- `GET /api/courses/:id` - Course details
- `POST /api/enroll` - Enroll user in course
- `PUT /api/progress` - Update module completion
- `POST /api/quiz` - Submit quiz answers

## Features Implemented in Demo
1.  **Authentication**: Simulated login/signup flow.
2.  **Dashboard**: Visual progress tracking with Charts.
3.  **Course Player**: Text/Video/Quiz rendering.
4.  **AI Tutor**: Integration with Google Gemini API for context-aware help.
5.  **Certificate**: Dynamic generation of a printable certificate.
