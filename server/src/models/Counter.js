import mongoose from 'mongoose';

// Atomic sequence for human-readable order numbers (#0427, #0428, …).
const counterSchema = new mongoose.Schema({ _id: String, seq: { type: Number, default: 0 } });

export const Counter = mongoose.model('Counter', counterSchema);
