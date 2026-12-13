import { Router } from "express";
import auth from "../../middleware/auth";
import { bookingController } from "./booking.controller";

const route = Router();

route.post("/", auth("attendee", "organizer"), bookingController.saveBooking);
route.get("/", auth("attendee", "organizer"), bookingController.getUserBookings);
route.patch(
  "/:id/cancel",
  auth("attendee", "organizer"),
  bookingController.cancelBooking
);

export const bookingRoute = route;