import express from 'express';
import { generateQRToken } from '../services/qr.service';
import { authMiddleware } from '../middleware/auth';
import { pool } from '../db/pool';

const router = express.Router();

// Get QR Token
router.get('/qr', authMiddleware, async (req: any, res) => {
  try {
    const userId = req.user.id;
    if (req.user.role !== 'citizen') {
      return res.status(403).json({ error: 'Akses ditolak. Hanya untuk warga.' });
    }

    const qrData = await generateQRToken(userId);
    res.json({ token: qrData.token, expiresAt: qrData.expiresAt });
  } catch (error: any) {
    res.status(500).json({ error: 'Gagal generate QR: ' + error.message });
  }
});

// Register NFC KTP
router.post('/register-ktp', authMiddleware, async (req: any, res) => {
  try {
    const userId = req.user.id;
    const { uid_ktp } = req.body;
    
    if (req.user.role !== 'citizen') {
      return res.status(403).json({ error: 'Akses ditolak. Hanya untuk warga.' });
    }
    
    if (!uid_ktp) {
      return res.status(400).json({ error: 'UID KTP tidak boleh kosong' });
    }

    await pool.query('UPDATE users SET uid_ktp = $1, is_ktp_registered = TRUE WHERE id = $2', [uid_ktp, userId]);
    
    res.json({ success: true, message: 'KTP berhasil dihubungkan.' });
  } catch (error: any) {
    res.status(500).json({ error: 'Gagal menghubungkan KTP: ' + error.message });
  }
});

export default router;
