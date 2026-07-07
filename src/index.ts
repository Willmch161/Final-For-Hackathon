import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import verifyRouter from './routes/verify';
import authRouter from './routes/auth';
import citizenRouter from './routes/citizen';

dotenv.config(); // Baca file .env

const app = express();
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false,
  crossOriginResourcePolicy: false,
  crossOriginOpenerPolicy: false,
})); // Tambah security headers tanpa CSP ketat agar Tesseract (Blob Worker) & Face-API bisa berjalan
app.use(cors({ origin: process.env.FRONTEND_URL }));
app.use(express.json({ limit: '10mb' })); // Parse JSON request

import path from 'path';

import adminRouter from './routes/admin';

// Routes
app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRouter);
app.use('/api/citizen', citizenRouter);
app.use('/api/verify', verifyRouter);
app.use('/api/admin', adminRouter);

// Serve Static Frontend (Merged Architecture)
app.use(express.static(path.join(__dirname, '../public')));

// Catch-all fallback for React Router
app.use((req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server berjalan di port ${PORT}`);
  console.log(`Web App & API siap diakses: http://localhost:${PORT}`);
});
