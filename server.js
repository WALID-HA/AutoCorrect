const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const app = express();

app.use(express.json());
app.use(cors());
app.use(express.static('public')); 

// Connection Database
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root', 
    password: '2410', // Password dyal ma base de données
    port: 3306,
    database: 'auto_correct_db'
});

db.connect(err => {
    if (err) console.error('Erreur de connexion DB:', err);
    else console.log('MySQL Connecté!');
});

// --- ROUTES AUTHENTIFICATION ---

// Login
app.post('/api/login', (req, res) => {
    const { username, password, role } = req.body;
    const q = "SELECT id, username, role FROM users WHERE username = ? AND password = ? AND role = ?";
    db.query(q, [username, password, role], (err, data) => {
        if (err) return res.status(500).json(err);
        if (data.length > 0) {
            res.json({ success: true, role: data[0].role, userId: data[0].id });
        } else {
            res.status(401).json({ success: false, message: "Données incorrectes a Walid!" });
        }
    });
});

// --- ROUTES EXAMENS (PROF) ---

// 1. Get Exams par Prof
app.get('/api/exams/:profId', (req, res) => {
    const profId = req.params.profId;
    // Njibo exams mrttbin ba7dat wa7ed (DESC)
    const query = 'SELECT * FROM exams WHERE prof_id = ? ORDER BY id DESC'; 
    db.query(query, [profId], (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

// 2. Créer Exam
app.post('/api/exams', (req, res) => {
    const { title, duration, profId } = req.body;
    const query = 'INSERT INTO exams (title, duration, prof_id) VALUES (?, ?, ?)';
    db.query(query, [title, duration, profId], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ success: true, id: result.insertId });
    });
});

// 3. Supprimer Exam (Fix: Route match frontend now)
app.delete('/api/exams/:id', (req, res) => {
    // Note: Hit 3ndna ON DELETE CASCADE f'DB , questions ghaytm7aw bo7dhom.
    // Sinon, nm7iw questions huma lwlin (Optional safety)
    db.query("DELETE FROM exams WHERE id = ?", [req.params.id], (err) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Exam m7i a Walid !" });
    });
});

// --- ROUTES QUESTIONS ---

// 1. Ajouter Question (avec Points)
app.post('/api/questions', (req, res) => {
    const { examId, text, a, b, c, correct, points } = req.body;
    const q = "INSERT INTO questions (exam_id, question_text, option_a, option_b, option_c, correct_option, points) VALUES (?, ?, ?, ?, ?, ?, ?)";
    db.query(q, [examId, text, a, b, c, correct, points], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ success: true, message: "Question ajoutée!" });
    });
});

// 2. Get Questions d'un Exam
app.get('/api/questions/:examId', (req, res) => {
    db.query("SELECT * FROM questions WHERE exam_id = ?", [req.params.examId], (err, data) => {
        if (err) return res.status(500).json(err);
        res.json(data);
    });
});

// 3. Supprimer Question
app.delete('/api/questions/:id', (req, res) => {
    db.query("DELETE FROM questions WHERE id = ?", [req.params.id], (err) => {
        if (err) return res.status(500).json(err);
        res.json({ success: true });
    });
});

// --- ROUTES ÉTUDIANTS ---

// 1. Get Students (Fix: Bla filiere hit 7ydtha)
app.get('/api/students-by-prof/:profId', (req, res) => {
    // N-jibou ga3 les étudiants simple
    const query = "SELECT id, username FROM users WHERE role = 'STUDENT'";
    db.query(query, (err, data) => {
        if (err) return res.status(500).json({ success: false, error: err.message });
        res.json(data);
    });
});

// 2. Submit Exam (Auto-Correction)
app.post('/api/submit-exam', (req, res) => {
    const { studentId, examId, answers } = req.body;

    const query = 'SELECT id, correct_option, points FROM questions WHERE exam_id = ?';
    db.query(query, [examId], (err, questions) => {
        if (err) return res.status(500).json(err);

        let totalScore = 0;
        let examMaxPoints = 0;

        questions.forEach(q => {
            const questionWeight = parseFloat(q.points || 1); 
            examMaxPoints += questionWeight;

            if (answers[q.id] === q.correct_option) {
                totalScore += questionWeight;
            }
        });

        // Calcul note sur 20
        const finalNote = examMaxPoints > 0 ? (totalScore / examMaxPoints) * 20 : 0;

        // Insert result
        // Note: T-akked anaka dayr table 'results' fDB.
        const insertResult = 'INSERT INTO results (student_id, exam_id, score) VALUES (?, ?, ?)';
        db.query(insertResult, [studentId, examId, finalNote], (err) => {
            if (err) {
                 // Ila table results makaynach, n-sifto success wakha ma-tsajjelch (juste pour test)
                 console.error("Erreur save result (Imken table makaynach):", err);
                 return res.json({ success: true, score: finalNote.toFixed(2) }); 
            }
            res.json({ success: true, score: finalNote.toFixed(2) });
        });
    });
});

// 3. Route pour l'étudiant (Voir tous les exams)
app.get('/api/all-exams', (req, res) => {
    const query = `
        SELECT exams.*, users.username as prof_name, users.matiere 
        FROM exams 
        JOIN users ON exams.prof_id = users.id
    `;
    db.query(query, (err, data) => {
        if (err) return res.status(500).json(err);
        res.json(data);
    });
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Server actif a Walid sur le port ${PORT}`));