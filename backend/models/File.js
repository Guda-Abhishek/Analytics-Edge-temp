import mongoose from 'mongoose';

const FileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  filename: { type: String },
  originalName: { type: String },
  path: { type: String },
  contentType: { type: String },
  size: { type: Number },
  uploadedAt: { type: Date, default: Date.now },
  data: { type: Buffer }
}, { collection: 'files' });

export default mongoose.model('File', FileSchema);
