import { Request, Response, NextFunction } from "express";
import { RestaurantService } from "../services/restaurant.service";

export class RestaurantController {
  private service: RestaurantService;

  constructor() {
    this.service = new RestaurantService();
  }

  createRestaurant = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const restaurant = await this.service.createRestaurant(req.body);
      res.status(201).json(restaurant);
    } catch (error) {
      next(error);
    }
  };

  addTable = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const restaurantId = parseInt(req.params.id as string);
      const table = await this.service.addTable(restaurantId, req.body);
      res.status(201).json(table);
    } catch (error) {
      next(error);
    }
  };

  getRestaurantDetails = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const restaurantId = parseInt(req.params.id as string);
      const { date, time } = req.query;
      const restaurant = await this.service.getRestaurantDetails(
        restaurantId,
        date as string,
        time as string
      );
      res.json(restaurant);
    } catch (error) {
      next(error);
    }
  };
}
