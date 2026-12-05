import type {Request, Response} from 'express';
import {
  createOrder,
  deleteOrder,
  fetchOrder,
  fetchOrders,
  fetchUserOrders,
} from './model.ts';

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

export const getUsersOrders = async (req: Request, res: Response) => {
  const result = await fetchUserOrders(Number(req.user?.user_id));
  if (!result.ok) {
    return res.status(500).json({message: result.error});
  }
  return res.json(result.data);
};

export const postOrder = async (req: Request, res: Response) => {
  const userId = req.user?.user_id;
  if (!userId) {
    return res.status(401).json({message: 'Käyttäjää ei tunnistettu'});
  }
  const {restaurant_id, items} = req.body;

  if (!restaurant_id || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({message: 'Virheellinen tilaus'});
  }

  const result = await createOrder(userId, restaurant_id, items);
  if (!result.ok) {
    return res.status(500).json({message: result.error});
  }
  return res.status(201).json({message: 'Tilaus tallennettu'});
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
