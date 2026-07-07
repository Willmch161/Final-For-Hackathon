"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const dotenv_1 = __importDefault(require("dotenv"));
const verify_1 = __importDefault(require("./routes/verify"));
const auth_1 = __importDefault(require("./routes/auth"));
const citizen_1 = __importDefault(require("./routes/citizen"));
dotenv_1.default.config(); // Baca file .env
const app = (0, express_1.default)();
app.use((0, helmet_1.default)({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: false,
    crossOriginOpenerPolicy: false,
})); // Tambah security headers tanpa CSP ketat agar Tesseract (Blob Worker) & Face-API bisa berjalan
app.use((0, cors_1.default)({ origin: process.env.FRONTEND_URL }));
app.use(express_1.default.json({ limit: '10mb' })); // Parse JSON request
const path_1 = __importDefault(require("path"));
const admin_1 = __importDefault(require("./routes/admin"));
// Routes
app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', auth_1.default);
app.use('/api/citizen', citizen_1.default);
app.use('/api/verify', verify_1.default);
app.use('/api/admin', admin_1.default);
// Serve Static Frontend (Merged Architecture)
app.use(express_1.default.static(path_1.default.join(__dirname, '../public')));
// Catch-all fallback for React Router
app.use((req, res) => {
    res.sendFile(path_1.default.join(__dirname, '../public/index.html'));
});
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`Server berjalan di port ${PORT}`);
    console.log(`Web App & API siap diakses: http://localhost:${PORT}`);
});
