import express from 'express';
import {
  getAllUsers,
  getUser,
  postUser,
  putUser,
  putUserAddress,
  deleteUserById,
} from './controller.ts';
import {
  authenticateToken,
  requireAdmin,
} from '../middlewares/authentication.ts';

const userRouter = express.Router();

/**
 * @api {get} /api/users List users
 * @apiName GetUsers
 * @apiGroup Users
 * @apiHeader {String} Authorization Bearer JWT for an admin user.
 * @apiSuccess {Object[]} users User list without password fields.
 * @apiError (401) MissingToken No bearer token was supplied.
 * @apiError (403) Forbidden The authenticated user is not an admin.
 * @apiError (500) ServerError The user list could not be loaded.
 */
userRouter
  .route('/')
  .get(authenticateToken, requireAdmin, getAllUsers)
  /**
   * @api {post} /api/users Register user
   * @apiName CreateUser
   * @apiGroup Users
   * @apiParam (Body) {String} username Non-empty username.
   * @apiParam (Body) {String} email Email address containing `@`.
   * @apiParam (Body) {String} password Password of at least 8 characters.
   * @apiSuccess (201) {String} message User created.
   * @apiSuccess (201) {Number} user_id New user ID.
   * @apiError (400) InvalidUserData Required fields or values are invalid.
   * @apiError (409) UserAlreadyExists Username or email is already in use.
   * @apiError (500) ServerError The user could not be created.
   */
  .post(postUser);

/**
 * @api {put} /api/users/:id/address Update own address
 * @apiName UpdateUserAddress
 * @apiGroup Users
 * @apiHeader {String} Authorization Bearer JWT for this user.
 * @apiParam {Number} id User ID; must match the authenticated user.
 * @apiParam (Body) {String|null} [user_address] New address, or null/omitted to clear it.
 * @apiSuccess {String} message Address updated.
 * @apiError (400) InvalidAddress Address or ID is invalid.
 * @apiError (401) MissingToken No bearer token was supplied.
 * @apiError (403) Forbidden The ID does not match the authenticated user.
 * @apiError (404) UserNotFound The user does not exist.
 * @apiError (500) ServerError The address could not be updated.
 */
userRouter.put('/:id/address', authenticateToken, putUserAddress);

userRouter
  .route('/:id')
  /**
   * @api {get} /api/users/:id Get user
   * @apiName GetUser
   * @apiGroup Users
   * @apiHeader {String} Authorization Bearer JWT for this user or an admin.
   * @apiParam {Number} id User ID.
   * @apiSuccess {Object[]} user Matching user row as an array.
   * @apiError (400) InvalidUserId The ID is invalid.
   * @apiError (401) MissingToken No bearer token was supplied.
   * @apiError (403) Forbidden The user may only view their own record unless they are an admin.
   * @apiError (404) UserNotFound The user does not exist.
   * @apiError (500) ServerError The user could not be loaded.
   */
  .get(authenticateToken, getUser)
  /**
   * @api {put} /api/users/:id Update user
   * @apiName UpdateUser
   * @apiGroup Users
   * @apiHeader {String} Authorization Bearer JWT for an admin user.
   * @apiParam {Number} id User ID.
   * @apiParam (Body) {String} [user_name] Non-empty username.
   * @apiParam (Body) {String} [user_email] Email address containing `@`.
   * @apiParam (Body) {String="customer","admin"} [user_role] Account role.
   * @apiSuccess {String} message User updated.
   * @apiError (400) InvalidUserData A supplied field is invalid.
   * @apiError (401) MissingToken No bearer token was supplied.
   * @apiError (403) Forbidden The authenticated user is not an admin.
   * @apiError (404) UserNotFound The user does not exist.
   * @apiError (409) DuplicateUser Username or email is already in use.
   * @apiError (500) ServerError The user could not be updated.
   */
  .put(authenticateToken, requireAdmin, putUser)
  /**
   * @api {delete} /api/users/:id Delete user
   * @apiName DeleteUser
   * @apiGroup Users
   * @apiHeader {String} Authorization Bearer JWT for an admin user.
   * @apiParam {Number} id User ID.
   * @apiSuccess (204) UserDeleted No response body.
   * @apiError (400) CannotDeleteSelf An admin cannot delete their own account.
   * @apiError (401) MissingToken No bearer token was supplied.
   * @apiError (403) Forbidden The authenticated user is not an admin.
   * @apiError (404) UserNotFound The user does not exist.
   * @apiError (409) UserReferenced Related data prevents deletion.
   * @apiError (500) ServerError The user could not be deleted.
   */
  .delete(authenticateToken, requireAdmin, deleteUserById);

export default userRouter;