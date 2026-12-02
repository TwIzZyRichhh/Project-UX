import type {ResultSetHeader, RowDataPacket} from 'mysql2';
import db from '../utils/database.ts';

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