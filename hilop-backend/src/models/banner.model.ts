import mongoose, { Schema, type Document } from 'mongoose';

export interface IBanner extends Document {
  title: string;
  subtitle?: string;
  imageUrl: string;
  link?: string;
  placement: 'hero' | 'secondary' | 'collection';
  order: number;
  isActive: boolean;
  startsAt?: Date;
  endsAt?: Date;
}

const bannerSchema = new Schema<IBanner>(
  {
    title: { type: String, required: true },
    subtitle: String,
    imageUrl: { type: String, required: true },
    link: String,
    placement: { type: String, enum: ['hero', 'secondary', 'collection'], required: true },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    startsAt: Date,
    endsAt: Date
  },
  { timestamps: true }
);

export const Banner = mongoose.model<IBanner>('Banner', bannerSchema);
