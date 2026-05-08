import type { NextFunction, Request, Response } from 'express';
import { Order } from '../models/order.model';
import { Product } from '../models/product.model';
import { User } from '../models/user.model';

export async function dashboardSummary(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const [userCount, productCount, orderCount, revenueAgg] = await Promise.all([
      User.countDocuments(),
      Product.countDocuments({ isPublished: true }),
      Order.countDocuments(),
      Order.aggregate<{ total: number }>([
        {
          $match: {
            status: { $nin: ['cancelled', 'refunded', 'pending_payment'] }
          }
        },
        { $group: { _id: null, total: { $sum: '$total' } } }
      ])
    ]);
    const revenue = revenueAgg[0]?.total ?? 0;
    const recentOrders = await Order.find()
      .sort({ createdAt: -1 })
      .limit(8)
      .populate('user', 'email firstName lastName')
      .lean();

    res.json({
      success: true,
      data: {
        totals: { users: userCount, products: productCount, orders: orderCount, revenue },
        recentOrders
      }
    });
  } catch (e) {
    next(e);
  }
}
