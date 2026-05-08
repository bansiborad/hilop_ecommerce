import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { randomBytes } from 'node:crypto';
import Stripe from 'stripe';
import { env } from '../config/env';
import { Address } from '../models/address.model';
import { Cart } from '../models/cart.model';
import { Order } from '../models/order.model';
import { Product } from '../models/product.model';
import type { Types } from 'mongoose';
import { ApiError } from '../middlewares/error.middleware';

function orderNumber(): string {
  return `HLP-${Date.now().toString(36)}-${randomBytes(3).toString('hex')}`.toUpperCase();
}

const checkoutSchema = z.object({
  addressId: z.string(),
  paymentMethod: z.enum(['stripe', 'razorpay', 'cod'])
});

export async function createCheckout(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.userId) throw new ApiError('Authentication required', 401);
    const body = checkoutSchema.parse(req.body);
    const cart = await Cart.findOne({ user: req.userId });
    if (!cart?.items.length) throw new ApiError('Cart is empty', 400);
    const address = await Address.findOne({ _id: body.addressId, user: req.userId });
    if (!address) throw new ApiError('Address not found', 404);

    const lines: Array<{
      product: Types.ObjectId;
      variantSku: string;
      name: string;
      quantity: number;
      unitPrice: number;
      image?: string;
    }> = [];
    let subtotal = 0;
    for (const line of cart.items) {
      const product = await Product.findById(line.product);
      if (!product) throw new ApiError('Product missing', 400);
      const v = product.variants.find((x) => x.sku === line.variantSku);
      if (!v || v.stock < line.quantity) throw new ApiError(`Insufficient stock for ${product.name}`, 400);
      const name = `${product.name} — ${v.name}`;
      subtotal += v.price * line.quantity;
      lines.push({
        product: product._id,
        variantSku: v.sku,
        name,
        quantity: line.quantity,
        unitPrice: v.price,
        image: v.images[0]
      });
    }

    const tax = Math.round(subtotal * 0.08 * 100) / 100;
    const shipping = subtotal > 500 ? 0 : 25;
    const discount = 0;
    const total = subtotal + tax + shipping - discount;

    const ord = await Order.create({
      orderNumber: orderNumber(),
      user: req.userId,
      items: lines,
      subtotal,
      tax,
      shipping,
      discount,
      total,
      status: body.paymentMethod === 'cod' ? 'processing' : 'pending_payment',
      paymentProvider: body.paymentMethod,
      shippingAddress: address.toObject(),
      socketRoom: `order:${req.userId}`
    });

    if (body.paymentMethod === 'cod') {
      cart.items = [];
      await cart.save();
    }

    if (body.paymentMethod === 'stripe' && env.STRIPE_SECRET_KEY) {
      const stripe = new Stripe(env.STRIPE_SECRET_KEY);
      const intent = await stripe.paymentIntents.create({
        amount: Math.round(total * 100),
        currency: 'usd',
        metadata: { orderId: ord.id }
      });
      ord.paymentIntentId = intent.id;
      await ord.save();
      res.status(201).json({
        success: true,
        data: {
          orderId: ord.id,
          clientSecret: intent.client_secret,
          amount: total
        }
      });
      return;
    }

    if (body.paymentMethod === 'stripe' && !env.STRIPE_SECRET_KEY) {
      throw new ApiError('Stripe not configured', 503);
    }

    res.status(201).json({
      success: true,
      data: { orderId: ord.id, message: 'Order created — complete payment flow for Razorpay in integration.' }
    });
  } catch (e) {
    next(e);
  }
}

export async function listMyOrders(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.userId) throw new ApiError('Unauthorized', 401);
    const orders = await Order.find({ user: req.userId }).sort({ createdAt: -1 }).limit(50).lean();
    res.json({ success: true, data: orders });
  } catch (e) {
    next(e);
  }
}

export async function getOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.userId) throw new ApiError('Unauthorized', 401);
    const order = await Order.findOne({ _id: req.params.id, user: req.userId }).lean();
    if (!order) throw new ApiError('Order not found', 404);
    res.json({ success: true, data: order });
  } catch (e) {
    next(e);
  }
}
