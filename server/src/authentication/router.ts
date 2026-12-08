import express from 'express';
import {getMe, postLogin} from './controller.ts';
import {authenticateToken} from '../middlewares/authentication.ts';

const authRouter = express.Router();

/**
 * @api {post} /api/auth/login Login
 * @apiName Login
 * @apiGroup Authentication
 * @apiDescription Authenticate with a username and password. The returned JWT expires after 24 hours.
 * @apiParam (Body) {String} username Account username.
 * @apiParam (Body) {String} password Account password.
 * @apiSuccess {Number} user_id User ID.
 * @apiSuccess {String} user_name Username.
 * @apiSuccess {String} user_email Email address.
 * @apiSuccess {String} user_role Account role.
 * @apiSuccess {String|null} user_address Delivery address.
 * @apiSuccess {String} token JWT for authenticated requests.
 * @apiSuccessExample {json} Success:
 *   HTTP/1.1 200 OK
 *   {
 *     "user_id": 1,
 *     "user_name": "Aino Virtanen",
 *     "user_email": "aino@example.com",
 *     "user_role": "customer",
 *     "user_address": null,
 *     "token": "<jwt>"
 *   }
 * @apiError (401) InvalidCredentials Username or password is incorrect.
 * @apiError (500) ServerError The login request could not be completed.
 */
authRouter.route('/login').post(postLogin);

/**
 * @api {get} /api/auth/me Current user
 * @apiName GetCurrentUser
 * @apiGroup Authentication
 * @apiHeader {String} Authorization Bearer JWT.
 * @apiSuccess {String} message Token status.
 * @apiSuccess {Object} user Authenticated user (ID, name, email, role, and address).
 * @apiError (401) MissingToken No bearer token was supplied.
 * @apiError (403) InvalidToken The supplied token is invalid or expired.
 */
authRouter.route('/me').get(authenticateToken, getMe);

export default authRouter;