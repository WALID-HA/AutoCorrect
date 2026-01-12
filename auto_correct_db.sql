CREATE DATABASE IF NOT EXISTS auto_correct_db;
USE auto_correct_db;

-- 1. Table des utilisateurs
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL,
    role ENUM('PROF', 'STUDENT') NOT NULL
);

-- 2. Table des examens
CREATE TABLE exams (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    duration INT NOT NULL,
    prof_id INT,
    FOREIGN KEY (prof_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 3. Table de relation Prof-Etudiant (Bach l'prof ishouf les étudiants dyalo)
CREATE TABLE prof_student (
    prof_id INT,
    student_id INT,
    PRIMARY KEY (prof_id, student_id),
    FOREIGN KEY (prof_id) REFERENCES users(id),
    FOREIGN KEY (student_id) REFERENCES users(id)
);

-- Inserer wahed l'prof l'test
INSERT INTO users (username, role) VALUES ('Prof_Walid', 'PROF');
-- Inserer chwia d'les étudiants l'test
INSERT INTO users (username, role) VALUES ('Etudiant_1', 'STUDENT'), ('Etudiant_2', 'STUDENT');
-- Liyiw had les étudiants m3a Walid l'prof (ID dyal Walid hwa 1)
INSERT INTO prof_student (prof_id, student_id) VALUES (1, 2), (1, 3);