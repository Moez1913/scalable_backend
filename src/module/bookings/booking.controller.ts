import type { NextFunction, Request, Response } from "express";
import type { IErrorField } from "../../types";
import AppError from "../../utils/AppError";
import { parseId, sendResponse } from "../../utils/sendResponse";
import { bookingService } from "./booking.service";

const saveBooking = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { event_id, tickets_booked } = req.body ?? {};
    const errors: IErrorField[] = [];

    if (
      typeof event_id !== "number" ||
      !Number.isInteger(event_id) ||
      event_id <= 0
    ) {
      errors.push({
        field: "event_id",
        message: "Must be a valid positive integer",
      });
    }

    if (
      typeof tickets_booked !== "number" ||
      !Number.isInteger(tickets_booked) ||
      tickets_booked < 1
    ) {
      errors.push({
        field: "tickets_booked",
        message: "Must be at least 1",
      });
    }

    if (errors.length > 0) {
      throw new AppError(400, "Validation Error", errors);
    }

    const bookingData = await bookingService.saveBookingInDb(req.user!.id, {
      event_id: event_id as number,
      tickets_booked: tickets_booked as number,
    });

    sendResponse(res, 201, "Tickets booked successfully", bookingData);
  } catch (error) {
    next(error);
  }
};

const getUserBookings = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const bookings = await bookingService.getUserBookingsFromDb(req.user!.id);
    sendResponse(res, 200, "Bookings retrieved successfully", bookings);
  } catch (error) {
    next(error);
  }
};

const cancelBooking = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const bookingId = parseId(req.params.id);
    const cancelledBooking = await bookingService.cancelBookingInDb(
      bookingId,
      req.user!.id
    );

    sendResponse(res, 200, "Booking cancelled successfully", cancelledBooking);
  } catch (error) {
    next(error);
  }
};

export const bookingController = {
  saveBooking,
  getUserBookings,
  cancelBooking,
};