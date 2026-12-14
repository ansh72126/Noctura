import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    conversation: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation', required: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true, trim: true, maxlength: 2000 },
    type: { type: String, enum: ['text'], default: 'text' },
    readAt: { type: Date, default: null },
    clientId: { type: String, default: null },
  },
  { timestamps: true }
);

messageSchema.index({ conversation: 1, createdAt: -1 });
messageSchema.index({ clientId: 1 }, { unique: true, sparse: true });

export default mongoose.model('Message', messageSchema);
