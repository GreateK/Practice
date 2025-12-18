CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(20) CHECK (role IN ('admin', 'teacher', 'student', 'parent')),
    created_at TIMESTAMP DEFAULT NOW()
);

INSERT INTO users (email, password_hash, full_name, role) 
	VALUES ('user400@example.com', '$2b$12$LeVuPDey5YlpYiUOAsOmXuf3lSmM86N9W/MJ1VyacZVIFAU9YZhlS', 'Andrew', 'student');
select * FROM users;
	
CREATE TABLE teachers (
    id SERIAL PRIMARY KEY,
    user_id INTEGER UNIQUE REFERENCES users(id) ON DELETE CASCADE
);

INSERT INTO teachers (user_id) 
	VALUES (8);
select * FROM teachers;

CREATE TABLE classes (
    id SERIAL PRIMARY KEY,
    name VARCHAR(20) NOT NULL,
    class_teacher_id INTEGER REFERENCES teachers(id)
);

INSERT INTO classes (name, class_teacher_id) 
	VALUES ('9A', 3);
select * FROM classes;

CREATE TABLE students (
    id SERIAL PRIMARY KEY,
    user_id INTEGER UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    class_id INTEGER REFERENCES classes(id)
);

INSERT INTO students (user_id, class_id) 
	VALUES (12, 2);
select * FROM students;

CREATE TABLE subjects (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    teacher_id INTEGER REFERENCES teachers(id)
);

INSERT INTO subjects (name, teacher_id) 
	VALUES ('Биология', 3);
select * FROM subjects;

CREATE TABLE schedule (
    id SERIAL PRIMARY KEY,
    class_id INTEGER REFERENCES classes(id),
    subject_id INTEGER REFERENCES subjects(id),
    weekday INTEGER CHECK (weekday BETWEEN 1 AND 7),
    lesson_number INTEGER CHECK (lesson_number BETWEEN 1 AND 10)
);

INSERT INTO schedule (class_id, subject_id, weekday, lesson_number) 
	VALUES (2, 1, 3, 5);
select * FROM schedule;

CREATE TABLE grades (
    id SERIAL PRIMARY KEY,
    student_id INTEGER REFERENCES students(id),
    subject_id INTEGER REFERENCES subjects(id),
    teacher_id INTEGER REFERENCES teachers(id),
    grade INTEGER CHECK (grade BETWEEN 1 AND 5),
    lesson_date DATE NOT NULL,
    comment TEXT
);

INSERT INTO grades (student_id, subject_id, teacher_id, grade, lesson_date, comment) 
	VALUES (8, 1, 3, 5, '2025-12-12', 'Молодец');
select * FROM grades;

CREATE TABLE attendance (
    id SERIAL PRIMARY KEY,
    student_id INTEGER REFERENCES students(id),
    subject_id INTEGER REFERENCES subjects(id),
    teacher_id INTEGER REFERENCES teachers(id),
    status VARCHAR(20) CHECK (status IN ('present', 'absent', 'late')),
    lesson_date DATE NOT NULL
);

INSERT INTO attendance (student_id, subject_id, teacher_id, status, lesson_date) 
	VALUES (8, 1, 3, 'present', '2025-12-12');
select * FROM attendance;
