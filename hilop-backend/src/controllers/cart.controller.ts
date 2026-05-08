import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { randomUUID } from 'node:crypto';
import type { ICart } from '../models/cart.model';
import { Cart } from '../models/cart.model';
import { Product } from '../models/product.model';
import { ApiError } from '../middlewares/error.middleware';

const addLineSchema = z.object({
  productId: z.string(),
  variantSku: z.string(),
  quantity: z.number().int().min(1).max(99)
});

async function getOrCreateCart(req: Request): Promise<{ cart: ICart; guestId?: string }> {
  if (req.userId) {
    let cart = await Cart.findOne({ user: req.userId });
    if (!cart) cart = await Cart.create({ user: req.userId, items: [] });
    return { cart };
  }
  const guestId = (req.headers['x-guest-id'] as string | undefined) ?? randomUUID();
  let cart = await Cart.findOne({ guestId });
  if (!cart) cart = await Cart.create({ guestId, items: [] });
  return { cart, guestId };
}

export async function getCart(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { cart, guestId } = await getOrCreateCart(req);
    res.json({
      success: true,
      data: { cart, guestId: req.userId ? undefined : guestId }
    });
  } catch (e) {
    next(e);
  }
}

export async function addToCart(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = addLineSchema.parse(req.body);
    const { cart, guestId } = await getOrCreateCart(req);

    const product = await Product.findById(body.productId);
    if (!product?.isPublished) throw new ApiError('Product not found', 404);
    const variant = product.variants.find((v) => v.sku === body.variantSku);
    if (!variant || variant.stock < body.quantity) throw new ApiError('Insufficient stock', 400);

    const line = cart.items.find(
      (i) => i.product.toString() === body.productId && i.variantSku === body.variantSku
    );
    if (line) {
      line.quantity += body.quantity;
      line.unitPrice = variant.price;
    } else {
      cart.items.push({
        product: product._id,
        variantSku: body.variantSku,
        quantity: body.quantity,
        unitPrice: variant.price
      });
    }
    cart.updatedAt = new Date();
    await cart.save();
    res.json({
      success: true,
      data: { cart, guestId: req.userId ? undefined : guestId }
    });
  } catch (e) {
    next(e);
  }
}

export async function updateLine(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const schema = z.object({ quantity: z.number().int().min(0).max(99) });
    const { quantity } = schema.parse(req.body);
    const { cart } = await getOrCreateCart(req);
    const { productId, variantSku } = req.params;
    const line = cart.items.find(
      (i) => i.product.toString() === productId && i.variantSku === variantSku
    );
    if (!line) throw new ApiError('Line not found', 404);
    if (quantity === 0) {
      cart.items = cart.items.filter((i) => i !== line);
    } else {
      const product = await Product.findById(productId);
      const v = product?.variants.find((x) => x.sku === variantSku);
      if (!v || v.stock < quantity) throw new ApiError('Insufficient stock', 400);
      line.quantity = quantity;
      line.unitPrice = v.price;
    }
    await cart.save();
    res.json({ success: true, data: { cart } });
  } catch (e) {
    next(e);
  }
}
