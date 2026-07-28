import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getDatabase } from '../../database/connection';
import { config } from '../../config/env';
import { AppError } from '../../shared/errors';
import { User } from '../../shared/types';

interface LoginResult {
  token: string;
  user: {
    id: string;
    username: string;
    role: string;
  };
}

export class AuthService {
  async login(username: string, password: string): Promise<LoginResult> {
    const db = getDatabase();

    const row = db
      .prepare('SELECT id, username, password_hash, role FROM users WHERE username = ?')
      .get(username) as any;

    if (!row) {
      throw AppError.unauthorized('Invalid credentials');
    }

    const valid = await bcrypt.compare(password, row.password_hash);
    if (!valid) {
      throw AppError.unauthorized('Invalid credentials');
    }

    const token = jwt.sign(
      { userId: row.id, role: row.role },
      config.JWT_SECRET,
      { expiresIn: config.JWT_EXPIRES_IN as any }
    );

    return {
      token,
      user: { id: row.id, username: row.username, role: row.role },
    };
  }

  getUserById(userId: string): User | null {
    const db = getDatabase();
    const row = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;
    if (!row) return null;

    return {
      id: row.id,
      username: row.username,
      passwordHash: row.password_hash,
      role: row.role,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}

export const authService = new AuthService();
