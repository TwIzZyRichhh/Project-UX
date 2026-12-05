import express from 'express';
import {
  getOrders,
  getOrderById,
  postOrder,
  removeOrder,
  getUsersOrders,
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

orderRouter.route('/user/:id').get(authenticateToken, getUsersOrders);
export default orderRouter;
