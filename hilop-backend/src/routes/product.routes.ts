import { Router } from 'express';
import * as product from '../controllers/product.controller';

const r = Router();

r.get('/home', product.homeSections);
r.get('/', product.listProducts);
r.get('/:slug', product.getProductBySlug);

export const productRoutes = r;
