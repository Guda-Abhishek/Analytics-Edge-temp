import mongoose from 'mongoose';
const layoutSchema = new mongoose.Schema({
  name: String,
  config: Object,
  createdAt: { type: Date, default: Date.now }
});
export default mongoose.model('Layout', layoutSchema);
