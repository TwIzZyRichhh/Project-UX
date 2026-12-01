import express from 'express';
import {getOrders, getOrderById} from './controller.ts';
import {
  authenticateToken,
  requireAdmin,
} from '../middlewares/authentication.ts';

const orderRouter = express.Router();

orderRouter.route('/').get(authenticateToken, requireAdmin, getOrders);
orderRouter.route('/:id').get(authenticateToken, requireAdmin, getOrderById);

export default orderRouter;
