import { Router } from 'express';
import * as admin from '../controllers/admin.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const r = Router();

r.use(authenticate);
r.use(authorize('admin', 'super_admin'));
r.get('/summary', admin.dashboardSummary);

export const adminRoutes = r;
