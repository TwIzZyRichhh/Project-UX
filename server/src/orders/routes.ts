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

/**
 * @api {get} /api/orders List orders
 * @apiName GetOrders
 * @apiGroup Orders
 * @apiHeader {String} Authorization Bearer JWT for an admin user.
 * @apiSuccess {Object[]} orders Order list.
 * @apiSuccess {Number} orders.order_id Order ID.
 * @apiSuccess {String} orders.restaurant_name Restaurant name.
 * @apiSuccess {String} orders.food_name Food name.
 * @apiSuccess {String} orders.price Price.
 * @apiSuccess {String} orders.user_name Customer name.
 * @apiSuccess {String|null} orders.user_address Customer address.
 * @apiError (401) MissingToken No bearer token was supplied.
 * @apiError (403) Forbidden The authenticated user is not an admin.
 * @apiError (500) ServerError The orders could not be loaded.
 */
orderRouter
  .route('/')
  .get(authenticateToken, requireAdmin, getOrders)
  /**
   * @api {post} /api/orders Create order
   * @apiName CreateOrder
   * @apiGroup Orders
   * @apiHeader {String} Authorization Bearer JWT for the customer.
   * @apiParam (Body) {Number} restaurant_id Restaurant ID.
   * @apiParam (Body) {Object[]} items Non-empty list of items.
   * @apiParam (Body) {Number} items[].food_id Food ID.
   * @apiParam (Body) {Number} items[].quantity Integer from 1 to 50.
   * @apiSuccess (201) {String} message Order saved.
   * @apiError (400) InvalidOrder restaurant_id is missing or items is invalid/empty.
   * @apiError (401) Unauthorized No authenticated user was identified.
   * @apiError (500) ServerError An item is invalid or the order could not be saved.
   */
  .post(authenticateToken, postOrder);

orderRouter
  .route('/:id')
  /**
   * @api {get} /api/orders/:id Get order
   * @apiName GetOrder
   * @apiGroup Orders
   * @apiHeader {String} Authorization Bearer JWT for an admin user.
   * @apiParam {Number} id Order ID.
   * @apiSuccess {Object[]} order Matching order as an array, empty if not found.
   * @apiError (401) MissingToken No bearer token was supplied.
   * @apiError (403) Forbidden The authenticated user is not an admin.
   * @apiError (500) ServerError The order could not be loaded.
   */
  .get(authenticateToken, requireAdmin, getOrderById)
  /**
   * @api {delete} /api/orders/:id Delete order
   * @apiName DeleteOrder
   * @apiGroup Orders
   * @apiHeader {String} Authorization Bearer JWT for an admin user.
   * @apiParam {Number} id Order ID.
   * @apiSuccess (204) OrderDeleted No response body.
   * @apiError (401) MissingToken No bearer token was supplied.
   * @apiError (403) Forbidden The authenticated user is not an admin.
   * @apiError (404) OrderNotFound The order does not exist.
   * @apiError (500) ServerError The order could not be deleted.
   */
  .delete(authenticateToken, requireAdmin, removeOrder);

/**
 * @api {get} /api/orders/user/:id Get current user's orders
 * @apiName GetCurrentUserOrders
 * @apiGroup Orders
 * @apiHeader {String} Authorization Bearer JWT.
 * @apiParam {Number} id URL parameter (currently ignored; the user ID comes from the JWT).
 * @apiSuccess {Object[]} orders Orders belonging to the authenticated user.
 * @apiError (401) MissingToken No bearer token was supplied.
 * @apiError (403) InvalidToken The supplied token is invalid or expired.
 * @apiError (500) ServerError The orders could not be loaded.
 */
orderRouter.route('/user/:id').get(authenticateToken, getUsersOrders);
export default orderRouter;
