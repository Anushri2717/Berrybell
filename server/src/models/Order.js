import mongoose from 'mongoose';

export const ORDER_STATUSES = ['serving', 'ready', 'collected'];

const layerSchema = new mongoose.Schema(
  { key: { type: String, required: true }, name: { type: String, required: true }, price: { type: Number, required: true } },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: Number, required: true, unique: true, index: true },
    // client-generated key: retrying the same order returns it instead of creating a duplicate
    idempotencyKey: { type: String, unique: true, sparse: true },
    product: { type: String, default: 'strawberry-parfait' },
    productName: { type: String, default: 'Strawberry parfait' },
    layers: { type: [layerSchema], required: true },
    base: { type: Number, required: true },
    total: { type: Number, required: true },
    skipped: { type: [String], default: [] },        // layer keys left out
    skippedCrunch: { type: Boolean, default: false },
    status: { type: String, enum: ORDER_STATUSES, default: 'serving', index: true },
    readyAt: { type: Date, required: true },        // estimate shown to the customer
    markedReadyAt: { type: Date },
    collectedAt: { type: Date },
  },
  { timestamps: true }
);

export const Order = mongoose.model('Order', orderSchema);
