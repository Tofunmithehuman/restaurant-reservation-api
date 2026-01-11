import { Router } from "express";
import { ReservationController } from "../controllers/reservation.controller";
import { validateReservation } from "../middleware/validation";

const router = Router();
const controller = new ReservationController();

router.post("/", validateReservation, controller.createReservation);
router.get("/availability", controller.checkAvailability);
router.get("/slots", controller.getAvailableTimeSlots);
router.get(
  "/restaurant/:restaurantId/date/:date",
  controller.getReservationsByDate
);
router.patch("/:id/cancel", controller.cancelReservation);

export default router;
