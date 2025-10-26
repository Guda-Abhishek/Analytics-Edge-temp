import express from 'express';
import Layout from '../models/Layout.js';
const router = express.Router();
router.post('/save', async (req,res)=> {
  const { name, config } = req.body;
  if (!name || !config) return res.status(400).json({ error: 'Missing' });
  const doc = await Layout.create({ name, config });
  res.json({ message: 'Saved', layout: doc });
});
router.get('/list', async (req,res)=> {
  const docs = await Layout.find({}).sort({createdAt:-1}).limit(50);
  res.json(docs);
});
router.get('/:id', async (req,res)=> {
  const doc = await Layout.findById(req.params.id);
  if (!doc) return res.status(404).json({ error: 'Not found' });
  res.json(doc);
});
export default router;
