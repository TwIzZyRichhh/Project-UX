import type {Request, Response} from 'express';
import {deleteOrder, fetchOrder, fetchOrders} from './model.ts';

export const getOrders = async (_req: Request, res: Response) => {
  const result = await fetchOrders();
  if (!result.ok) {
    return res.status(500).json({message: result.error});
  }
  return res.json(result.data);
};

export const getOrderById = async (req: Request, res: Response) => {
  const result = await fetchOrder(Number(req.params.id));
  if (!result.ok) {
    return res.status(500).json({message: result.error});
  }
  return res.json(result.data);
};

export const removeOrder = async (req: Request, res: Response) => {
  const result = await deleteOrder(Number(req.params.id));
  if (!result.ok) {
    return res
      .status(result.error === 'not_found' ? 404 : 500)
      .json({message: result.error});
  }
  return res.status(204).send();
};