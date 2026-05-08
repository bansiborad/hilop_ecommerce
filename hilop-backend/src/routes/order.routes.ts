import { Router } from 'express';
import * as order from '../controllers/order.controller';
import { authenticate } from '../middlewares/auth.middleware';

const r = Router();

r.use(authenticate);
r.post('/checkout', order.createCheckout);
r.get('/', order.listMyOrders);
r.get('/:id', order.getOrder);

export const orderRoutes = r;
