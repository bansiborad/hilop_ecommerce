import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { Category } from '../models/category.model';
import { Product } from '../models/product.model';
import { paginateModel } from '../utils/pagination';
import { cacheGet, cacheSet } from '../services/cache.service';
import { ApiError } from '../middlewares/error.middleware';

const listQuery = z.object({
  page: z.coerce.number().optional(),
  limit: z.coerce.number().optional(),
  category: z.string().optional(),
  q: z.string().optional(),
  sort: z.enum(['new', 'price_asc', 'price_desc', 'trending']).optional()
});

export async function listProducts(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const q = listQuery.parse(req.query);
    const cacheKey = `products:list:${JSON.stringify(q)}`;
    const cached = await cacheGet<unknown>(cacheKey);
    if (cached) {
      res.json({ success: true, data: cached });
      return;
    }

    const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const filter: Record<string, unknown> = { isPublished: true };
    if (q.category) {
      const cat = await Category.findOne({ slug: q.category });
      if (cat) filter.category = cat._id;
    }
    if (q.q?.trim()) {
      const rx = new RegExp(escape(q.q.trim()), 'i');
      filter.$or = [{ name: rx }, { tags: rx }, { summary: rx }];
    }

    let sort: Record<string, 1 | -1> = { createdAt: -1 };
    if (q.sort === 'price_asc') sort = { 'variants.0.price': 1 };
    if (q.sort === 'price_desc') sort = { 'variants.0.price': -1 };
    if (q.sort === 'trending') sort = { trendingScore: -1, createdAt: -1 };

    const result = await paginateModel(Product, filter, { page: q.page, limit: q.limit }, sort);
    const payload = {
      ...result,
      data: result.data.map((p) => ({
        id: p._id,
        name: p.name,
        slug: p.slug,
        summary: p.summary,
        isFeatured: p.isFeatured,
        isFlashSale: p.isFlashSale,
        ratingAvg: p.ratingAvg,
        variants: p.variants?.slice(0, 1),
        tags: p.tags
      }))
    };
    await cacheSet(cacheKey, payload, 60);
    res.json({ success: true, data: payload });
  } catch (e) {
    next(e);
  }
}

export async function getProductBySlug(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { slug } = req.params;
    const p = await Product.findOne({ slug, isPublished: true })
      .populate('category', 'name slug')
      .populate('brand', 'name slug')
      .lean();
    if (!p) throw new ApiError('Product not found', 404);
    const similar = await Product.find({
      isPublished: true,
      _id: { $ne: p._id },
      category: p.category
    })
      .limit(6)
      .select('name slug variants summary ratingAvg')
      .lean();
    res.json({
      success: true,
      data: { product: p, similar }
    });
  } catch (e) {
    next(e);
  }
}

export async function homeSections(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const cacheKey = 'home:sections';
    const cached = await cacheGet<unknown>(cacheKey);
    if (cached) {
      res.json({ success: true, data: cached });
      return;
    }

    const [featured, newArrivals, flash, trending] = await Promise.all([
      Product.find({ isPublished: true, isFeatured: true })
        .limit(6)
        .select('name slug variants summary ratingAvg isFlashSale')
        .lean(),
      Product.find({ isPublished: true })
        .sort({ createdAt: -1 })
        .limit(8)
        .select('name slug variants summary ratingAvg')
        .lean(),
      Product.find({ isPublished: true, isFlashSale: true })
        .limit(4)
        .select('name slug variants flashEndsAt')
        .lean(),
      Product.find({ isPublished: true })
        .sort({ trendingScore: -1 })
        .limit(8)
        .select('name slug variants summary')
        .lean()
    ]);

    const categories = await Category.find({ isActive: true }).sort({ order: 1 }).limit(12).lean();

    const payload = { featured, newArrivals, flash, trending, categories };
    await cacheSet(cacheKey, payload, 120);
    res.json({ success: true, data: payload });
  } catch (e) {
    next(e);
  }
}
