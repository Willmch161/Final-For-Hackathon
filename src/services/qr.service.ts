import { v4 as uuidv4 } from 'uuid';
import { pool } from '../db/pool';

export const generateQRToken = async (userId: string) => {
  const token = uuidv4();
  // Token berlaku 60 detik
  const expiresAt = new Date(Date.now() + 60 * 1000);

  await pool.query(
    `UPDATE users SET qr_token = $1, qr_token_expires_at = $2 WHERE id = $3`,
    [token, expiresAt, userId]
  );
  return { token, expiresAt };
};

export const validateQRToken = async (token: string) => {
  const result = await pool.query(
    `SELECT * FROM users WHERE qr_token = $1 AND qr_token_expires_at > NOW()`,
    [token]
  );
  return result.rows[0] || null; // null jika tidak ditemukan/expired
};
