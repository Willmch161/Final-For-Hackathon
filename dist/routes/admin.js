"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const pool_1 = require("../db/pool");
const router = express_1.default.Router();
// Login Admin
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        // Template akun admin langsung masuk (Sesuai request)
        if (username === 'admin' && password === 'admin') {
            const token = jsonwebtoken_1.default.sign({ id: 1, role: 'admin' }, process.env.JWT_SECRET || 'secret', { expiresIn: '24h' });
            return res.json({ token, admin: { id: 1, username: 'admin' } });
        }
        const result = await pool_1.pool.query('SELECT * FROM admins WHERE username = $1', [username]);
        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'Username atau password salah' });
        }
        const admin = result.rows[0];
        const isMatch = await bcryptjs_1.default.compare(password, admin.password_hash);
        if (!isMatch) {
            return res.status(401).json({ error: 'Username atau password salah' });
        }
        const token = jsonwebtoken_1.default.sign({ id: admin.id, role: 'admin' }, process.env.JWT_SECRET || 'secret', { expiresIn: '24h' });
        res.json({ token, admin: { id: admin.id, username: admin.username } });
    }
    catch (error) {
        res.status(500).json({ error: 'Gagal login: ' + error.message });
    }
});
// Middleware auth admin
const adminAuth = (req, res, next) => {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token)
        return res.status(401).json({ error: 'Akses ditolak' });
    try {
        const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET);
        if (decoded.role !== 'admin') {
            return res.status(403).json({ error: 'Akses ditolak. Bukan admin.' });
        }
        req.user = decoded;
        next();
    }
    catch (error) {
        res.status(401).json({ error: 'Token tidak valid' });
    }
};
// GET all institutions (pending, approved, rejected)
router.get('/institutions', adminAuth, async (req, res) => {
    try {
        const result = await pool_1.pool.query('SELECT id, institution_name, category, email, status, created_at FROM institutions ORDER BY created_at DESC');
        res.json(result.rows);
    }
    catch (error) {
        res.status(500).json({ error: 'Gagal mengambil data: ' + error.message });
    }
});
// UPDATE institution status
router.put('/institutions/:id/status', adminAuth, async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body; // 'approved' atau 'rejected'
        await pool_1.pool.query('UPDATE institutions SET status = $1 WHERE id = $2', [status, id]);
        res.json({ success: true, message: `Status diubah menjadi ${status}` });
    }
    catch (error) {
        res.status(500).json({ error: 'Gagal mengubah status: ' + error.message });
    }
});
exports.default = router;
