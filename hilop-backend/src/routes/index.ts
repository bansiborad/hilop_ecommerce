import { Router } from 'express';
import { adminRoutes } from './admin.routes';
import { authRoutes } from './auth.routes';
import { cartRoutes } from './cart.routes';
import { orderRoutes } from './order.routes';
import { productRoutes } from './product.routes';

const r = Router();

r.use('/auth', authRoutes);
r.use('/products', productRoutes);
r.use('/cart', cartRoutes);
r.use('/orders', orderRoutes);
r.use('/admin', adminRoutes);

export const routes = r;
