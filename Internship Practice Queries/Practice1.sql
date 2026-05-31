CREATE TABLE students (
    student_id INTEGER PRIMARY KEY,
    name TEXT,
    major TEXT,
    grade INTEGER
);

INSERT INTO students (name, major, grade)
VALUES
('Alex', 'Information Science', 92),
('Sam', 'Business', 85),
('Jordan', 'Computer Science', 78);

SELECT *
FROM students;
