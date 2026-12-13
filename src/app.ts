import cors from "cors";
import express from "express";
import errorMiddleware from "./middleware/error.middleware";
import { authRoute } from "./module/auth/auth.route";
import { bookingRoute } from "./module/bookings/booking.route";
import { eventRoute } from "./module/events/event.route";
import AppError from "./utils/AppError";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/v1/auth", authRoute);
app.use("/api/v1/events", eventRoute);
app.use("/api/v1/bookings", bookingRoute);

app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "EventHive API is running",
    data: null,
  });
});

app.use((req, _res, next) => {
  next(new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`));
});

app.use(errorMiddleware);

export default app;