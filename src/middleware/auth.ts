import type { Request, Response, NextFunction } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { adminAuth } from '../lib/firebase-admin.ts';
import { getOrCreateUser } from '../db/users.ts';

export interface DbUserRecord {
  id: number;
  uid: string;
  email: string;
  name: string;
  role: string;
  track: string;
  bio: string;
  yearLabel: string;
  universitySlug: string;
  courseSlug: string;
  avatarUrl: string;
  status: string;
}

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  dbUser?: DbUserRecord;
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Não autenticado: token em falta.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Não autenticado: token vazio.' });
    return;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.user = decoded;
    req.dbUser = await getOrCreateUser(
      decoded.uid,
      decoded.email ?? '',
      typeof decoded.name === 'string' ? decoded.name : undefined,
      typeof decoded.picture === 'string' ? decoded.picture : undefined
    );
    if (req.dbUser.status === 'Suspenso') {
      res.status(403).json({ error: 'Esta conta encontra-se suspensa.' });
      return;
    }
    next();
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    res.status(401).json({ error: 'Token de autenticação inválido ou expirado.' });
  }
};

export const requireRole = (allowed: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.dbUser) {
      res.status(401).json({ error: 'Não autenticado.' });
      return;
    }
    if (!allowed.includes(req.dbUser.role)) {
      res.status(403).json({ error: 'Sem permissão para executar esta acção.' });
      return;
    }
    next();
  };
};
