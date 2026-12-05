import type {ResultSetHeader, RowDataPacket} from 'mysql2';
import db from '../utils/database.ts';

type OrderItem = {food_id: number; quantity: number};

export const fetchOrders = async () => {
  try {
    const [rows] = await db.query<RowDataPacket[]>(
      `
      SELECT o.order_id, r.name AS restaurant_name, f.food_name, f.price,
             u.user_name, u.user_address
      FROM orders o
      JOIN restaurants r ON r.restaurant_id = o.restaurant_id
      JOIN \`user\` u ON u.user_id = o.user_id
      JOIN food f ON f.food_id = o.food_id
      `,
    );
    return {ok: true, data: rows};
  } catch (e) {
    console.error('error', e);
    return {ok: false, error: 'Database error'};
  }
};

export const fetchOrder = async (id: number) => {
  try {
    const [rows] = await db.query<RowDataPacket[]>(
      `
      SELECT o.order_id, r.name AS restaurant_name, f.food_name, f.price,
             u.user_name, u.user_address
      FROM orders o
      JOIN restaurants r ON r.restaurant_id = o.restaurant_id
      JOIN \`user\` u ON u.user_id = o.user_id
      JOIN food f ON f.food_id = o.food_id
      WHERE o.order_id = ?
      `,
      [id],
    );
    return {ok: true, data: rows};
  } catch (e) {
    console.error('error', e);
    return {ok: false, error: 'Database error'};
  }
};

export const fetchUserOrders = async (id: number) => {
  try {
    const [rows] = await db.query<RowDataPacket[]>(
      `
      SELECT o.order_id, r.name AS restaurant_name, f.food_name, f.price,
             u.user_name, u.user_address
      FROM orders o
      JOIN restaurants r ON r.restaurant_id = o.restaurant_id
      JOIN \`user\` u ON u.user_id = o.user_id
      JOIN food f ON f.food_id = o.food_id
      WHERE o.user_id = ?
      `,
      [id],
    );
    return {ok: true, data: rows};
  } catch (e) {
    console.error('error', e);
    return {ok: false, error: 'Database error'};
  }
};

export const createOrder = async (
  userId: number,
  restaurantId: number,
  items: OrderItem[],
) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    for (const item of items) {
      const quantity = Number(item.quantity);
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
        throw new Error('invalid_quantity');
      }

      // Varmistetaan, että ruoka on olemassa
      const [rows] = await conn.query<RowDataPacket[]>(
        `SELECT food_id FROM food WHERE food_id = ?`,
        [item.food_id],
      );
      if (rows.length === 0) throw new Error('invalid_food');

      // Yksi rivi per kappale
      for (let i = 0; i < quantity; i++) {
        await conn.query(
          `INSERT INTO orders (user_id, restaurant_id, food_id) VALUES (?, ?, ?)`,
          [userId, restaurantId, item.food_id],
        );
      }
    }

    await conn.commit();
    return {ok: true};
  } catch (e) {
    await conn.rollback();
    console.error('error', e);
    return {ok: false, error: 'Database error'};
  } finally {
    conn.release();
  }
};

export const deleteOrder = async (id: number) => {
  try {
    const [result] = await db.query<ResultSetHeader>(
      `DELETE FROM orders WHERE order_id = ?`,
      [id],
    );
    if (result.affectedRows === 0) {
      return {ok: false, error: 'not_found'};
    }
    return {ok: true};
  } catch (e) {
    console.error('error', e);
    return {ok: false, error: 'Database error'};
  }
};
