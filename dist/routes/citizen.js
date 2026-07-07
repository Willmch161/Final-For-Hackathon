"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const qr_service_1 = require("../services/qr.service");
const auth_1 = require("../middleware/auth");
const pool_1 = require("../db/pool");
const router = express_1.default.Router();
// Get QR Token
router.get('/qr', auth_1.authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;
        if (req.user.role !== 'citizen') {
            return res.status(403).json({ error: 'Akses ditolak. Hanya untuk warga.' });
        }
        const qrData = await (0, qr_service_1.generateQRToken)(userId);
        res.json({ token: qrData.token, expiresAt: qrData.expiresAt });
    }
    catch (error) {
        res.status(500).json({ error: 'Gagal generate QR: ' + error.message });
    }
});
// Register NFC KTP
router.post('/register-ktp', auth_1.authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;
        const { uid_ktp } = req.body;
        if (req.user.role !== 'citizen') {
            return res.status(403).json({ error: 'Akses ditolak. Hanya untuk warga.' });
        }
        if (!uid_ktp) {
            return res.status(400).json({ error: 'UID KTP tidak boleh kosong' });
        }
        await pool_1.pool.query('UPDATE users SET uid_ktp = $1, is_ktp_registered = TRUE WHERE id = $2', [uid_ktp, userId]);
        res.json({ success: true, message: 'KTP berhasil dihubungkan.' });
    }
    catch (error) {
        res.status(500).json({ error: 'Gagal menghubungkan KTP: ' + error.message });
    }
});
exports.default = router;
