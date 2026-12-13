import { Router } from "express";
import auth from "../../middleware/auth";
import { eventController } from "./event.controller";

const route = Router();

route.post("/", auth("organizer"), eventController.createEvent);
route.get("/", eventController.getAllEvents);
route.get("/:id", eventController.getEvent);
route.patch("/:id", auth("organizer"), eventController.updateEvent);
route.delete("/:id", auth("organizer"), eventController.deletEvent);

export const eventRoute = route;