"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.pool = void 0;
const pg_1 = require("pg");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
// Pool adalah sekumpulan koneksi database yang siap dipakai
// Lebih efisien daripada buka-tutup koneksi setiap kali query
exports.pool = new pg_1.Pool({
    connectionString: process.env.DATABASE_URL,
    max: 20, // Maksimal 20 koneksi bersamaan
    idleTimeoutMillis: 30000, // Tutup koneksi yang idle > 30 detik
});
