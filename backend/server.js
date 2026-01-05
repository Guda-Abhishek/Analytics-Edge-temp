import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import bodyParser from 'body-parser';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

import authRoute from './routes/auth.js';
import uploadRoute from './routes/uploadRoute.js';
import analyzeRoute from './routes/analyzeRoute.js';
import transformRoute from './routes/transformRoute.js';
import getdataRoute from './routes/getdataRoute.js';
import layoutRoute from './routes/layoutRoute.js';
import jsonToExcel from './routes/jsonToExcel.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(bodyParser.json({ limit: '50mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// default DB is 'Analytics-Edge' unless overridden by env
const MONGO_URL = process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/Analytics-Edge';

mongoose.connect(MONGO_URL, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log('MongoDB Connected'))
  .catch(err => console.log('MongoDB connection error:', err));

/* Routes */
app.use('/api/auth', authRoute);
app.use('/api/upload', uploadRoute);       // <-- ensures POST /api/upload works
app.use('/api/analyze', analyzeRoute);
app.use('/api/transform', transformRoute);
app.use('/api/getdata', getdataRoute);
app.use('/api/layout', layoutRoute);
app.use('/api/json-to-excel', jsonToExcel);

app.get('/', (req, res) => res.send('Server running'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
