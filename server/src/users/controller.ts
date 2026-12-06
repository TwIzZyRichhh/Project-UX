import type {Request, Response} from 'express';
import {
  createUser,
  deleteUser,
  listUser,
  listUsers,
  updateUser,
  updateUserAddress,
} from './model.ts';

export const getAllUsers = async (_req: Request, res: Response) => {
  const result = await listUsers();
  if (!result.ok) {
    return res.status(500).json({message: result.error});
  }
  return res.json(result.data);
};

export const getUser = async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({message: 'Invalid user id'});
  }

  // Käyttäjä saa hakea vain oman tietueensa, admin kenen tahansa
  if (Number(req.user?.user_id) !== id && req.user?.user_role !== 'admin') {
    return res.status(403).json({message: 'Forbidden'});
  }

  const result = await listUser(id);
  if (!result.ok) {
    if (result.error === 'Käyttäjää ei löytynyt') {
      return res.status(404).json({message: result.error});
    }
    return res.status(500).json({message: 'Internal server error'});
  }
  return res.json(result.data);
};

export const postUser = async (req: Request, res: Response) => {
  const {username, email, password} = req.body ?? {};

  if (
    typeof username !== 'string' ||
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    !username.trim() ||
    !email.includes('@') ||
    password.length < 8
  ) {
    return res.status(400).json({message: 'Invalid user data'});
  }

  const result = await createUser({
    username: username.trim(),
    email: email.trim(),
    password,
  });

  if (!result.ok) {
    if (result.error === 'duplicate') {
      return res.status(409).json({message: 'User already exists'});
    }
    return res.status(500).json({message: 'Internal server error'});
  }
  return res.status(201).json({message: 'User created', ...result.data});
};

export const putUser = async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({message: 'Invalid user id'});
  }

  const {user_name, user_email, user_role} = req.body ?? {};

  if (
    (user_name !== undefined &&
      (typeof user_name !== 'string' || !user_name.trim())) ||
    (user_email !== undefined &&
      (typeof user_email !== 'string' || !user_email.includes('@'))) ||
    (user_role !== undefined && !['customer', 'admin'].includes(user_role))
  ) {
    return res.status(400).json({message: 'Invalid user data'});
  }

  const result = await updateUser(id, {
    user_name: user_name?.trim(),
    user_email: user_email?.trim(),
    user_role,
  });

  if (!result.ok) {
    if (result.error === 'not_found') {
      return res.status(404).json({message: 'User not found'});
    }
    if (result.error === 'duplicate') {
      return res
        .status(409)
        .json({message: 'Username or email already in use'});
    }
    return res.status(500).json({message: 'Internal server error'});
  }
  return res.json({message: 'User updated'});
};

export const putUserAddress = async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({message: 'Invalid user id'});
  }

  // Käyttäjä saa muokata vain omaa osoitettaan
  if (Number(req.user?.user_id) !== id) {
    return res
      .status(403)
      .json({message: 'You can only edit your own address'});
  }

  const raw = req.body?.user_address;
  if (raw !== undefined && raw !== null && typeof raw !== 'string') {
    return res.status(400).json({message: 'Invalid address'});
  }

  const osoite = (raw ?? '').trim().slice(0, 255);
  const result = await updateUserAddress(id, osoite || null);

  if (!result.ok) {
    if (result.error === 'not_found') {
      return res.status(404).json({message: 'User not found'});
    }
    return res.status(500).json({message: 'Internal server error'});
  }
  return res.json({message: 'Address updated'});
};

export const deleteUserById = async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({message: 'Invalid user id'});
  }

  if (Number(req.user?.user_id) === id) {
    return res
      .status(400)
      .json({message: 'You cannot delete your own account'});
  }

  const result = await deleteUser(id);
  if (!result.ok) {
    if (result.error === 'not_found') {
      return res.status(404).json({message: 'User not found'});
    }
    if (result.error === 'referenced') {
      return res
        .status(409)
        .json({message: 'User has related data, delete not possible'});
    }
    return res.status(500).json({message: 'Internal server error'});
  }
  return res.sendStatus(204);
};