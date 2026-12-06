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

userRouter
  .route('/')
  .get(authenticateToken, requireAdmin, getAllUsers)
  .post(postUser);

userRouter.put('/:id/address', authenticateToken, putUserAddress);

userRouter
  .route('/:id')
  .get(authenticateToken, getUser)
  .put(authenticateToken, requireAdmin, putUser)
  .delete(authenticateToken, requireAdmin, deleteUserById);

export default userRouter;