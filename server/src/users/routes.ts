import express from 'express';
import type {NextFunction, Request, Response} from 'express';
import {
  getAllUsers,
  getUser,
  postUser,
  putUser,
  deleteUserById,
} from './controller.ts';
import {authenticateToken} from '../middlewares/authentication.ts'; // muuta polku ja nimi omaasi

const userRouter = express.Router();

const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (req.user?.user_role !== 'admin') return res.sendStatus(403);
  next();
};

userRouter
  .route('/')
  .get(authenticateToken, requireAdmin, getAllUsers)
  .post(postUser);

userRouter
  .route('/:id')
  .get(authenticateToken, requireAdmin, getUser)
  .put(authenticateToken, requireAdmin, putUser)
  .delete(authenticateToken, requireAdmin, deleteUserById);

export default userRouter;