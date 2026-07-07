"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const uuid_1 = require("uuid");
const pool_1 = require("../db/pool");
const router = express_1.default.Router();
// Register Citizen
router.post('/citizen/register', async (req, res) => {
    const { fullname, nik, email, password, uid_ktp } = req.body;
    if (!fullname || !nik || !email || !password) {
        return res.status(400).json({ error: 'Harap lengkapi semua field' });
    }
    try {
        const salt = await bcryptjs_1.default.genSalt(10);
        const password_hash = await bcryptjs_1.default.hash(password, salt);
        const finalUidKtp = uid_ktp || `DUMMY-${Date.now()}`;
        const result = await pool_1.pool.query(`INSERT INTO users (fullname, nik, email, password_hash, uid_ktp) 
       VALUES ($1, $2, $3, $4, $5) RETURNING id, fullname, email`, [fullname, nik, email, password_hash, finalUidKtp]);
        res.json({ message: 'Registrasi warga berhasil', user: result.rows[0] });
    }
    catch (error) {
        if (error.code === '23505') {
            return res.status(400).json({ error: 'NIK atau Email sudah terdaftar.' });
        }
        res.status(500).json({ error: 'Gagal registrasi: ' + error.message });
    }
});
// Login Citizen
router.post('/citizen/login', async (req, res) => {
    const { email, password, nik, nfc_uid } = req.body;
    try {
        let result;
        if (nik) {
            // Biometric / OCR Login
            result = await pool_1.pool.query(`SELECT * FROM users WHERE nik = $1`, [nik]);
            if (result.rows.length === 0)
                return res.status(401).json({ error: 'NIK tidak ditemukan. Silakan daftar terlebih dahulu.' });
        }
        else if (nfc_uid) {
            // NFC Login
            result = await pool_1.pool.query(`SELECT * FROM users WHERE uid_ktp = $1`, [nfc_uid]);
            if (result.rows.length === 0)
                return res.status(401).json({ error: 'KTP tidak terdaftar. Silakan daftar terlebih dahulu.' });
        }
        else {
            // Normal Login
            result = await pool_1.pool.query(`SELECT * FROM users WHERE email = $1`, [email]);
            if (result.rows.length === 0)
                return res.status(401).json({ error: 'Email atau password salah' });
            const user = result.rows[0];
            const isMatch = await bcryptjs_1.default.compare(password, user.password_hash);
            if (!isMatch)
                return res.status(401).json({ error: 'Email atau password salah' });
        }
        const user = result.rows[0];
        const token = jsonwebtoken_1.default.sign({ id: user.id, role: 'citizen' }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });
        res.json({ message: 'Login berhasil', token, user: { id: user.id, fullname: user.fullname, email: user.email } });
    }
    catch (error) {
        console.error('Error during citizen login:', error);
        res.status(500).json({ error: 'Gagal login: ' + error.message });
    }
});
// Register Institution
router.post('/institution/register', async (req, res) => {
    const { institution_name, category, email, password } = req.body;
    if (!institution_name || !email || !password) {
        return res.status(400).json({ error: 'Harap lengkapi field penting' });
    }
    try {
        const salt = await bcryptjs_1.default.genSalt(10);
        const password_hash = await bcryptjs_1.default.hash(password, salt);
        const api_key = (0, uuid_1.v4)(); // Generate unique API key for institution
        const result = await pool_1.pool.query(`INSERT INTO institutions (institution_name, category, email, password_hash, api_key) 
       VALUES ($1, $2, $3, $4, $5) RETURNING id, institution_name, email, status`, [institution_name, category || null, email, password_hash, api_key]);
        res.json({ message: 'Registrasi instansi berhasil', institution: result.rows[0] });
    }
    catch (error) {
        res.status(500).json({ error: 'Gagal registrasi instansi: ' + error.message });
    }
});
// Login Institution
router.post('/institution/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const result = await pool_1.pool.query(`SELECT * FROM institutions WHERE email = $1`, [email]);
        if (result.rows.length === 0)
            return res.status(401).json({ error: 'Email atau password salah' });
        const inst = result.rows[0];
        const isMatch = await bcryptjs_1.default.compare(password, inst.password_hash);
        if (!isMatch)
            return res.status(401).json({ error: 'Email atau password salah' });
        if (inst.status === 'pending') {
            return res.status(403).json({ error: 'Akun instansi Anda masih dalam proses peninjauan (pending) oleh Admin.' });
        }
        if (inst.status === 'rejected') {
            return res.status(403).json({ error: 'Pendaftaran instansi Anda ditolak.' });
        }
        const token = jsonwebtoken_1.default.sign({ id: inst.id, role: 'institution' }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });
        res.json({ message: 'Login berhasil', token, institution: { id: inst.id, name: inst.institution_name, email: inst.email, status: inst.status } });
    }
    catch (error) {
        res.status(500).json({ error: 'Gagal login: ' + error.message });
    }
});
exports.default = router;
