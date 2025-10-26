import express from 'express';
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
const router = express.Router();
const PY = process.env.PYTHON || 'python';
router.get('/:id', (req,res)=> {
  let id = req.params.id;
  let filePath = id;
  if (!id.includes('/') && !id.toLowerCase().endsWith('.csv') && !id.toLowerCase().endsWith('.xlsx')) {
    filePath = path.join(__dirname, '..', 'uploads', id);
    if (!fs.existsSync(filePath)) filePath = path.join(__dirname, '..', 'sample_files', id);
  }
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'File not found' });
  const script = path.join(__dirname, '..', 'python', 'processor.py');
  const py = spawn(PY, [script, 'getdata', filePath]);
  let out=''; let err='';
  py.stdout.on('data', d=> out+=d.toString());
  py.stderr.on('data', d=> err+=d.toString());
  py.on('close', ()=> {
    if (err) console.error('py err', err);
    try { res.json(JSON.parse(out)); } catch(e){ res.status(500).json({ error:'Invalid python JSON', raw: out, pyErr: err }); }
  });
});
router.post('/', (req,res)=> {
  const { filePath } = req.body;
  if (!filePath || !fs.existsSync(filePath)) return res.status(400).json({ error: 'File not found' });
  const script = path.join(__dirname, '..', 'python', 'processor.py');
  const py = spawn(PY, [script, 'getdata', filePath]);
  let out=''; let err='';
  py.stdout.on('data', d=> out+=d.toString());
  py.stderr.on('data', d=> err+=d.toString());
  py.on('close', ()=> {
    if (err) console.error('py err', err);
    try { res.json(JSON.parse(out)); } catch(e){ res.status(500).json({ error:'Invalid python JSON', raw: out, pyErr: err }); }
  });
});
export default router;
