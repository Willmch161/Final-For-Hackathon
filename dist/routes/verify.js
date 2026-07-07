"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const qr_service_1 = require("../services/qr.service");
const consent_service_1 = require("../services/consent.service");
const pool_1 = require("../db/pool");
const router = express_1.default.Router();
// POST /api/verify/qr
// Dipanggil oleh instansi setelah scan QR warga
router.post('/qr', async (req, res) => {
    const { qr_token, project_id } = req.body;
    try {
        // 1. Validasi token QR
        const user = await (0, qr_service_1.validateQRToken)(qr_token);
        if (!user)
            return res.status(400).json({ error: 'QR tidak valid atau sudah kadaluwarsa' });
        // 2. Ambil allowed_fields dari proyek instansi
        const perms = await pool_1.pool.query(`SELECT allowed_fields FROM permissions WHERE project_id = $1`, [project_id]);
        const allowedFields = perms.rows[0]?.allowed_fields || [];
        // 3. Ambil institution_id dari project
        const project = await pool_1.pool.query(`SELECT institution_id FROM projects WHERE id = $1`, [project_id]);
        const institutionId = project.rows[0]?.institution_id;
        // 4. Filter data sesuai consent
        const filteredData = (0, consent_service_1.filterUserData)(user, allowedFields);
        // 5. Catat ke log
        await pool_1.pool.query(`INSERT INTO verification_logs
        (user_id, institution_id, project_id, verification_method, requested_fields, status)
        VALUES ($1, $2, $3, 'qr', $4, 'success')`, [user.id, institutionId, project_id, allowedFields]);
        res.json({ verified: true, data: filteredData });
    }
    catch (error) {
        console.error('Verification error:', error);
        res.status(500).json({ error: 'Terjadi kesalahan saat verifikasi' });
    }
});
exports.default = router;
