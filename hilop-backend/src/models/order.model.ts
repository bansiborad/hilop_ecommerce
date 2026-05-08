import mongoose, { Schema, type Document } from 'mongoose';

export type OrderStatus =
  | 'pending_payment'
  | 'paid'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'refunded';

export type PaymentProvider = 'stripe' | 'razorpay' | 'cod';

export interface IOrderLine {
  product: mongoose.Types.ObjectId;
  variantSku: string;
  name: string;
  quantity: number;
  unitPrice: number;
  image?: string;
}

export interface IOrder extends Document {
  orderNumber: string;
  user: mongoose.Types.ObjectId;
  items: IOrderLine[];
  subtotal: number;
  tax: number;
  shipping: number;
  discount: number;
  total: number;
  currency: string;
  status: OrderStatus;
  paymentProvider?: PaymentProvider;
  paymentIntentId?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  shippingAddress: Record<string, unknown>;
  invoiceUrl?: string;
  trackingNumber?: string;
  notes?: string;
  socketRoom: string;
  createdAt: Date;
  updatedAt: Date;
}

const lineSchema = new Schema<IOrderLine>(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    variantSku: { type: String, required: true },
    name: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true },
    image: String
  },
  { _id: false }
);

const orderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    items: [lineSchema],
    subtotal: { type: Number, required: true },
    tax: { type: Number, required: true, default: 0 },
    shipping: { type: Number, required: true, default: 0 },
    discount: { type: Number, default: 0 },
    total: { type: Number, required: true },
    currency: { type: String, default: 'USD' },
    status: {
      type: String,
      enum: ['pending_payment', 'paid', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'],
      default: 'pending_payment',
      index: true
    },
    paymentProvider: { type: String, enum: ['stripe', 'razorpay', 'cod'] },
    paymentIntentId: String,
    razorpayOrderId: String,
    razorpayPaymentId: String,
    shippingAddress: { type: Schema.Types.Mixed, required: true },
    invoiceUrl: String,
    trackingNumber: String,
    notes: String,
    socketRoom: { type: String, required: true, index: true }
  },
  { timestamps: true }
);

orderSchema.index({ createdAt: -1 });
orderSchema.index({ user: 1, createdAt: -1 });

export const Order = mongoose.model<IOrder>('Order', orderSchema);
