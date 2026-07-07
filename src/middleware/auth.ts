import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export const authMiddleware = (req: any, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Token tidak ada' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET!);
    next(); // Lanjut ke handler berikutnya
  } catch {
    res.status(401).json({ error: 'Token tidak valid' });
  }
};
