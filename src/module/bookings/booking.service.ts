import { pool } from "../../config/db";
import type { ICreateBookingPayload } from "../../types";
import AppError from "../../utils/AppError";

const saveBookingInDb = async (
  attendeeId: number,
  payload: ICreateBookingPayload
) => {
  const { event_id, tickets_booked } = payload;
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const eventResult = await client.query(
      `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
      [event_id]
    );

    if (eventResult.rows.length === 0) {
      throw new AppError(404, "Event not found");
    }

    const event = eventResult.rows[0] as {
      id: number;
      organizer_id: number;
      date: Date | string;
      available_seats: number;
      price: string | number;
    };

    if (event.organizer_id === attendeeId) {
      throw new AppError(
        403,
        "Organizers cannot book tickets for their own events"
      );
    }

    if (new Date(event.date) <= new Date()) {
      throw new AppError(
        400,
        "Cannot book tickets for an event that has already passed"
      );
    }

    if (event.available_seats < tickets_booked) {
      throw new AppError(400, "Insufficient available seats for this event");
    }

    const totalPrice = (Number(event.price) * tickets_booked).toFixed(2);

    await client.query(
      `
        UPDATE events
        SET available_seats = available_seats - $1, updated_at = NOW()
        WHERE id = $2
      `,
      [tickets_booked, event_id]
    );

    const bookingResult = await client.query(
      `
        INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
        VALUES ($1, $2, $3, $4, 'confirmed')
        RETURNING *
      `,
      [event_id, attendeeId, tickets_booked, totalPrice]
    );

    await client.query("COMMIT");
    return bookingResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const getUserBookingsFromDb = async (attendeeId: number) => {
  const result = await pool.query(
    `
      SELECT
        b.id,
        b.tickets_booked,
        b.total_price,
        b.status,
        b.created_at,
        e.id AS event_id,
        e.title AS event_title,
        e.date AS event_date,
        e.location AS event_location
      FROM bookings b
      JOIN events e ON b.event_id = e.id
      WHERE b.attendee_id = $1
      ORDER BY b.created_at DESC
    `,
    [attendeeId]
  );

  return result.rows.map((row: Record<string, unknown>) => ({
    id: row.id,
    event: {
      id: row.event_id,
      title: row.event_title,
      date: row.event_date,
      location: row.event_location,
    },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
  }));
};

const cancelBookingInDb = async (bookingId: number, userId: number) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const bookingResult = await client.query(
      `
        SELECT b.*, e.date AS event_date
        FROM bookings b
        JOIN events e ON b.event_id = e.id
        WHERE b.id = $1
        FOR UPDATE OF b, e
      `,
      [bookingId]
    );

    if (bookingResult.rows.length === 0) {
      throw new AppError(404, "Booking not found");
    }

    const booking = bookingResult.rows[0] as {
      id: number;
      event_id: number;
      attendee_id: number;
      tickets_booked: number;
      status: "confirmed" | "cancelled";
      event_date: Date | string;
    };

    if (booking.attendee_id !== userId) {
      throw new AppError(
        403,
        "Forbidden: You can only cancel your own bookings"
      );
    }

    if (booking.status === "cancelled") {
      throw new AppError(409, "Booking is already cancelled");
    }

    if (new Date(booking.event_date) <= new Date()) {
      throw new AppError(
        400,
        "Cannot cancel booking after the event has started"
      );
    }

    const updatedBookingResult = await client.query(
      `
        UPDATE bookings
        SET status = 'cancelled', updated_at = NOW()
        WHERE id = $1
        RETURNING *
      `,
      [bookingId]
    );

    await client.query(
      `
        UPDATE events
        SET available_seats = available_seats + $1, updated_at = NOW()
        WHERE id = $2
      `,
      [booking.tickets_booked, booking.event_id]
    );

    await client.query("COMMIT");
    return updatedBookingResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const bookingService = {
  saveBookingInDb,
  getUserBookingsFromDb,
  cancelBookingInDb,
};