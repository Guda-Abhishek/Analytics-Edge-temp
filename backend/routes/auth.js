import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import ExcelJS from 'exceljs';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret_in_env';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function appendUserToExcel({ fullName, email, phone, passwordHash, createdAt }) {
  const workbook = new ExcelJS.Workbook();
  const filePath = path.join(__dirname, '..', 'users.xlsx');

  try {
    if (fs.existsSync(filePath) && fs.statSync(filePath).size > 0) {
      await workbook.xlsx.readFile(filePath);
    } else {
      const sheet = workbook.addWorksheet('Users');
      sheet.addRow(['Full Name', 'Email', 'Phone', 'PasswordHash', 'CreatedAt']);
    }
  } catch (err) {
    console.warn('Excel file unreadable, recreating...', err && err.message);
    const sheet = workbook.addWorksheet('Users');
    sheet.addRow(['Full Name', 'Email', 'Phone', 'PasswordHash', 'CreatedAt']);
  }

  const sheet = workbook.getWorksheet('Users') || workbook.addWorksheet('Users');
  sheet.addRow([fullName, email, phone || '', passwordHash, createdAt.toISOString()]);
  await workbook.xlsx.writeFile(filePath);
}

router.post('/register', async (req, res) => {
  try {
    const { fullName, email, phone, password } = req.body;
    if (!fullName || !email || !password) return res.status(400).json({ error: 'Full name, email and password required' });

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ error: 'Email already registered' });

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);

    const user = await User.create({ fullName, email, phone, passwordHash: hash });

    // append to Excel (safe)
    await appendUserToExcel({
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      passwordHash: user.passwordHash,
      createdAt: user.createdAt
    });

    const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

    res.json({ message: 'Registered', token, user: { id: user._id, fullName: user.fullName, email: user.email, phone: user.phone } });
  } catch (e) { console.error('Registration error:', e); res.status(500).json({ error: e.message }); }
});

router.post('/login', async (req, res) => {
  try {
    const { credential, password } = req.body;
    if (!credential || !password) return res.status(400).json({ error: 'Credential and password are required' });

    const query = credential.includes('@') ? { email: credential } : { phone: credential };
    const user = await User.findOne(query);
    if (!user) return res.status(400).json({ error: 'User not found' });

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return res.status(400).json({ error: 'Invalid password' });

    const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ message: 'Login successful', token, user: { id: user._id, fullName: user.fullName, email: user.email, phone: user.phone } });
  } catch (e) { console.error('Login error:', e); res.status(500).json({ error: e.message }); }
});

export default router;
