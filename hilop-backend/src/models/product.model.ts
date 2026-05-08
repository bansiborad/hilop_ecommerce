import mongoose, { Schema, type Document } from 'mongoose';

export interface IProductVariant {
  sku: string;
  name: string;
  attributes: Record<string, string>;
  price: number;
  compareAtPrice?: number;
  stock: number;
  images: string[];
}

export interface IProductSpec {
  label: string;
  value: string;
}

export interface IProduct extends Document {
  name: string;
  slug: string;
  description: string;
  summary?: string;
  category: mongoose.Types.ObjectId;
  brand?: mongoose.Types.ObjectId;
  variants: IProductVariant[];
  specifications: IProductSpec[];
  tags: string[];
  ratingAvg: number;
  reviewCount: number;
  isFeatured: boolean;
  isFlashSale: boolean;
  flashEndsAt?: Date;
  metaTitle?: string;
  metaDescription?: string;
  isPublished: boolean;
  trendingScore: number;
  createdAt: Date;
  updatedAt: Date;
}

const variantSchema = new Schema<IProductVariant>(
  {
    sku: { type: String, required: true },
    name: { type: String, required: true },
    attributes: { type: Schema.Types.Mixed, default: {} },
    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, min: 0 },
    stock: { type: Number, required: true, min: 0, default: 0 },
    images: [{ type: String }]
  },
  { _id: false }
);

const productSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true, index: 'text' },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, required: true },
    summary: String,
    category: { type: Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    brand: { type: Schema.Types.ObjectId, ref: 'Brand', index: true },
    variants: [variantSchema],
    specifications: [{ label: String, value: String, _id: false }],
    tags: [{ type: String, index: true }],
    ratingAvg: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    isFeatured: { type: Boolean, default: false, index: true },
    isFlashSale: { type: Boolean, default: false, index: true },
    flashEndsAt: Date,
    metaTitle: String,
    metaDescription: String,
    isPublished: { type: Boolean, default: false, index: true },
    trendingScore: { type: Number, default: 0, index: true }
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', description: 'text', tags: 'text' });
productSchema.index({ category: 1, isPublished: 1, createdAt: -1 });
productSchema.index({ 'variants.sku': 1 });

export const Product = mongoose.model<IProduct>('Product', productSchema);
