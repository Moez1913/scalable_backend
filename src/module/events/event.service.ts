import { pool } from "../../config/db";
import type { ICreateEventPayload, IUpdateEventPayload } from "../../types";
import AppError from "../../utils/AppError";

const createEventInDb = async (
  payload: ICreateEventPayload,
  organizerId: number
) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  const result = await pool.query(
    `
      INSERT INTO events (
        title, description, category, date, location,
        total_seats, available_seats, price, organizer_id
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      total_seats,
      price,
      organizerId,
    ]
  );

  return result.rows[0];
};

const getEventsFromDb = async (search?: string) => {
  const keyword = search?.trim();

  if (keyword) {
    const result = await pool.query(
      `
        SELECT * FROM events
        WHERE title ILIKE $1 OR description ILIKE $1
        ORDER BY created_at DESC
      `,
      [`%${keyword}%`]
    );
    return result.rows;
  }

  const result = await pool.query(`
    SELECT * FROM events
    ORDER BY created_at DESC
  `);
  return result.rows;
};

const getEvent = async (id: number) => {
  const result = await pool.query(
    `
      SELECT
        e.*,
        u.id AS org_id,
        u.name AS org_name,
        u.email AS org_email
      FROM events e
      JOIN users u ON e.organizer_id = u.id
      WHERE e.id = $1
    `,
    [id]
  );

  if (result.rows.length === 0) {
    throw new AppError(404, "Event not found");
  }

  const row = result.rows[0] as Record<string, unknown>;

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    date: row.date,
    location: row.location,
    total_seats: row.total_seats,
    available_seats: row.available_seats,
    price: row.price,
    organizer_id: row.organizer_id,
    organizer: {
      id: row.org_id,
      name: row.org_name,
      email: row.org_email,
    },
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
};

const updateEvent = async (
  id: number,
  organizerId: number,
  payload: IUpdateEventPayload
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const existingResult = await client.query(
      `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
      [id]
    );

    if (existingResult.rows.length === 0) {
      throw new AppError(404, "Event not found");
    }

    const existingEvent = existingResult.rows[0] as { organizer_id: number };
    if (existingEvent.organizer_id !== organizerId) {
      throw new AppError(403, "Forbidden: You can only update your own events");
    }

    // Build dynamic SET clause only for fields sent in request body
    const fields: string[] = [];
    const values: unknown[] = [];
    let paramIndex = 1;

    if (payload.title !== undefined) {
      fields.push(`title = $${paramIndex++}`);
      values.push(payload.title);
    }
    if (payload.description !== undefined) {
      fields.push(`description = $${paramIndex++}`);
      values.push(payload.description);
    }
    if (payload.category !== undefined) {
      fields.push(`category = $${paramIndex++}`);
      values.push(payload.category);
    }
    if (payload.date !== undefined) {
      fields.push(`date = $${paramIndex++}`);
      values.push(payload.date);
    }
    if (payload.location !== undefined) {
      fields.push(`location = $${paramIndex++}`);
      values.push(payload.location);
    }

    // Recalculate available_seats when total_seats is updated
    if (payload.total_seats !== undefined) {
      const soldResult = await client.query(
        `
          SELECT COALESCE(SUM(tickets_booked), 0)::INT AS sold
          FROM bookings
          WHERE event_id = $1 AND status = 'confirmed'
        `,
        [id]
      );
      const sold = (soldResult.rows[0] as { sold: number }).sold;
      const newAvailableSeats = payload.total_seats - sold;

      if (newAvailableSeats < 0) {
        throw new AppError(
          400,
          "Total seats cannot be lower than tickets already sold"
        );
      }

      fields.push(`total_seats = $${paramIndex++}`);
      values.push(payload.total_seats);
      fields.push(`available_seats = $${paramIndex++}`);
      values.push(newAvailableSeats);
    }

    if (payload.price !== undefined) {
      fields.push(`price = $${paramIndex++}`);
      values.push(payload.price);
    }

    fields.push(`updated_at = NOW()`);
    values.push(id);

    const updatedResult = await client.query(
      `
        UPDATE events
        SET ${fields.join(", ")}
        WHERE id = $${paramIndex}
        RETURNING *
      `,
      values
    );

    await client.query("COMMIT");
    return updatedResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const deleteEvent = async (id: number, organizerId: number) => {
  const existingResult = await pool.query(
    `SELECT id, organizer_id FROM events WHERE id = $1`,
    [id]
  );

  if (existingResult.rows.length === 0) {
    throw new AppError(404, "Event not found");
  }

  const existingEvent = existingResult.rows[0] as { organizer_id: number };
  if (existingEvent.organizer_id !== organizerId) {
    throw new AppError(403, "Forbidden: You can only delete your own events");
  }

  const confirmedResult = await pool.query(
    `
      SELECT COUNT(*)::INT AS confirmed_count
      FROM bookings
      WHERE event_id = $1 AND status = 'confirmed'
    `,
    [id]
  );

  const confirmedCount = (
    confirmedResult.rows[0] as { confirmed_count: number }
  ).confirmed_count;

  if (confirmedCount > 0) {
    throw new AppError(400, "Cannot delete event with confirmed bookings");
  }

  await pool.query(`DELETE FROM events WHERE id = $1`, [id]);
  return null;
};

export const eventService = {
  createEventInDb,
  getEventsFromDb,
  getEvent,
  deleteEvent,
  updateEvent,
};