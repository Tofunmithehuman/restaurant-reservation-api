import { Router } from "express";
import { RestaurantController } from "../controllers/restaurant.controller";
import { validateRestaurant, validateTable } from "../middleware/validation";

const router = Router();
const controller = new RestaurantController();

router.post("/", validateRestaurant, controller.createRestaurant);
router.post("/:id/tables", validateTable, controller.addTable);
router.get("/:id", controller.getRestaurantDetails);

export default router;
