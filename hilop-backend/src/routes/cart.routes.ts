import { Router } from 'express';
import * as cart from '../controllers/cart.controller';
import { optionalAuthenticate } from '../middlewares/auth.middleware';

const r = Router();

r.use(optionalAuthenticate);
r.get('/', cart.getCart);
r.post('/items', cart.addToCart);
r.patch('/items/:productId/:variantSku', cart.updateLine);

export const cartRoutes = r;
