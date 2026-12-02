import express from 'express';
import {
  getOrders,
  getOrderById,
  postOrder,
  removeOrder,
} from './controller.ts';
import {
  authenticateToken,
  requireAdmin,
} from '../middlewares/authentication.ts';

const orderRouter = express.Router();

orderRouter
  .route('/')
  .get(authenticateToken, requireAdmin, getOrders)
  .post(authenticateToken, postOrder);

orderRouter
  .route('/:id')
  .get(authenticateToken, requireAdmin, getOrderById)
  .delete(authenticateToken, requireAdmin, removeOrder);

export default orderRouter;