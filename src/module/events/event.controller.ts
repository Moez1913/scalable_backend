import type { NextFunction, Request, Response } from "express";
import type { IErrorField, IUpdateEventPayload } from "../../types";
import AppError from "../../utils/AppError";
import { parseId, sendResponse } from "../../utils/sendResponse";
import { eventService } from "./event.service";

const createEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { title, description, category, date, location, total_seats, price } =
      req.body ?? {};
    const errors: IErrorField[] = [];

    if (typeof title !== "string" || !title.trim()) {
      errors.push({ field: "title", message: "Title is required" });
    }
    if (typeof description !== "string" || !description.trim()) {
      errors.push({ field: "description", message: "Description is required" });
    }
    if (typeof category !== "string" || !category.trim()) {
      errors.push({ field: "category", message: "Category is required" });
    }
    if (typeof date !== "string" || Number.isNaN(Date.parse(date))) {
      errors.push({ field: "date", message: "Valid date is required" });
    }
    if (typeof location !== "string" || !location.trim()) {
      errors.push({ field: "location", message: "Location is required" });
    }
    if (
      typeof total_seats !== "number" ||
      !Number.isInteger(total_seats) ||
      total_seats <= 0
    ) {
      errors.push({
        field: "total_seats",
        message: "Total seats must be an integer greater than 0",
      });
    }
    if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
      errors.push({
        field: "price",
        message: "Price must be a number greater than or equal to 0",
      });
    }

    if (errors.length > 0) {
      throw new AppError(400, "Validation Error", errors);
    }

    const result = await eventService.createEventInDb(
      {
        title: (title as string).trim(),
        description: (description as string).trim(),
        category: (category as string).trim(),
        date: (date as string).trim(),
        location: (location as string).trim(),
        total_seats: total_seats as number,
        price: price as number,
      },
      req.user!.id
    );

    sendResponse(res, 201, "Event created successfully", result);
  } catch (error) {
    next(error);
  }
};

const getAllEvents = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const search =
      typeof req.query.search === "string" ? req.query.search : undefined;
    const result = await eventService.getEventsFromDb(search);

    sendResponse(res, 200, "Events retrieved successfully", result);
  } catch (error) {
    next(error);
  }
};

const getEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseId(req.params.id);
    const result = await eventService.getEvent(id);

    sendResponse(res, 200, "Event retrieved successfully", result);
  } catch (error) {
    next(error);
  }
};

const updateEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseId(req.params.id);
    const body = req.body ?? {};
    const errors: IErrorField[] = [];
    const payload: IUpdateEventPayload = {};

    if (body.title !== undefined) {
      if (typeof body.title !== "string" || !body.title.trim()) {
        errors.push({ field: "title", message: "Title must be non-empty" });
      } else {
        payload.title = body.title.trim();
      }
    }

    if (body.description !== undefined) {
      if (typeof body.description !== "string" || !body.description.trim()) {
        errors.push({
          field: "description",
          message: "Description must be non-empty",
        });
      } else {
        payload.description = body.description.trim();
      }
    }

    if (body.category !== undefined) {
      if (typeof body.category !== "string" || !body.category.trim()) {
        errors.push({
          field: "category",
          message: "Category must be non-empty",
        });
      } else {
        payload.category = body.category.trim();
      }
    }

    if (body.date !== undefined) {
      if (
        typeof body.date !== "string" ||
        Number.isNaN(Date.parse(body.date))
      ) {
        errors.push({ field: "date", message: "Valid date is required" });
      } else {
        payload.date = body.date.trim();
      }
    }

    if (body.location !== undefined) {
      if (typeof body.location !== "string" || !body.location.trim()) {
        errors.push({
          field: "location",
          message: "Location must be non-empty",
        });
      } else {
        payload.location = body.location.trim();
      }
    }

    if (body.total_seats !== undefined) {
      if (
        typeof body.total_seats !== "number" ||
        !Number.isInteger(body.total_seats) ||
        body.total_seats <= 0
      ) {
        errors.push({
          field: "total_seats",
          message: "Total seats must be an integer greater than 0",
        });
      } else {
        payload.total_seats = body.total_seats;
      }
    }

    if (body.price !== undefined) {
      if (
        typeof body.price !== "number" ||
        !Number.isFinite(body.price) ||
        body.price < 0
      ) {
        errors.push({
          field: "price",
          message: "Price must be a number greater than or equal to 0",
        });
      } else {
        payload.price = body.price;
      }
    }

    if (errors.length > 0) {
      throw new AppError(400, "Validation Error", errors);
    }

    if (Object.keys(payload).length === 0) {
      throw new AppError(400, "Validation Error", [
        { field: "body", message: "At least one field is required to update" },
      ]);
    }

    const result = await eventService.updateEvent(id, req.user!.id, payload);
    sendResponse(res, 200, "Event updated successfully", result);
  } catch (error) {
    next(error);
  }
};

const deletEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseId(req.params.id);
    await eventService.deleteEvent(id, req.user!.id);

    sendResponse(res, 200, "Event deleted successfully", null);
  } catch (error) {
    next(error);
  }
};

export const eventController = {
  createEvent,
  getAllEvents,
  getEvent,
  deletEvent,
  updateEvent,
};
