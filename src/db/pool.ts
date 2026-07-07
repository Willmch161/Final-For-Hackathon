import { Pool } from 'pg';
import dotenv from 'dotenv';
dotenv.config();

// Pool adalah sekumpulan koneksi database yang siap dipakai
// Lebih efisien daripada buka-tutup koneksi setiap kali query
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20, // Maksimal 20 koneksi bersamaan
  idleTimeoutMillis: 30000, // Tutup koneksi yang idle > 30 detik
});
