"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateQRToken = exports.generateQRToken = void 0;
const uuid_1 = require("uuid");
const pool_1 = require("../db/pool");
const generateQRToken = async (userId) => {
    const token = (0, uuid_1.v4)();
    // Token berlaku 60 detik
    const expiresAt = new Date(Date.now() + 60 * 1000);
    await pool_1.pool.query(`UPDATE users SET qr_token = $1, qr_token_expires_at = $2 WHERE id = $3`, [token, expiresAt, userId]);
    return { token, expiresAt };
};
exports.generateQRToken = generateQRToken;
const validateQRToken = async (token) => {
    const result = await pool_1.pool.query(`SELECT * FROM users WHERE qr_token = $1 AND qr_token_expires_at > NOW()`, [token]);
    return result.rows[0] || null; // null jika tidak ditemukan/expired
};
exports.validateQRToken = validateQRToken;
