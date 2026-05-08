import mongoose, { Schema, type Document } from 'mongoose';

export interface ICartLine {
  product: mongoose.Types.ObjectId;
  variantSku: string;
  quantity: number;
  unitPrice: number;
}

export interface ICart extends Document {
  user?: mongoose.Types.ObjectId;
  guestId?: string;
  items: ICartLine[];
  couponCode?: string;
  updatedAt: Date;
}

const lineSchema = new Schema<ICartLine>(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    variantSku: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 }
  },
  { _id: false }
);

const cartSchema = new Schema<ICart>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', index: true, sparse: true },
    guestId: { type: String, index: true, sparse: true },
    items: [lineSchema],
    couponCode: String,
    updatedAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

cartSchema.index({ user: 1 }, { unique: true, partialFilterExpression: { user: { $exists: true } } });
cartSchema.index({ guestId: 1 }, { unique: true, partialFilterExpression: { guestId: { $exists: true } } });

export const Cart = mongoose.model<ICart>('Cart', cartSchema);
