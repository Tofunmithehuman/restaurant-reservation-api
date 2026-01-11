import { Request, Response, NextFunction } from "express";
import { ReservationService } from "../services/reservation.service";
import { getFromCache, setInCache } from "../config/redis";

export class ReservationController {
  private service: ReservationService;

  constructor() {
    this.service = new ReservationService();
  }

  createReservation = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const reservation = await this.service.createReservation(req.body);
      res.status(201).json(reservation);
    } catch (error) {
      next(error);
    }
  };

  checkAvailability = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const { restaurantId, partySize, date, time, duration } = req.query;

      const cacheKey = `availability:${restaurantId}:${date}:${time}:${partySize}:${duration}`;
      const cached = await getFromCache(cacheKey);

      if (cached) {
        return res.json(JSON.parse(cached));
      }

      const table = await this.service.findAvailableTable(
        parseInt(restaurantId as string),
        parseInt(partySize as string),
        date as string,
        time as string,
        parseInt((duration as string) || "120")
      );

      const result = {
        available: !!table,
        table: table
          ? {
              id: table.id,
              tableNumber: table.tableNumber,
              capacity: table.capacity,
            }
          : null,
      };

      await setInCache(cacheKey, JSON.stringify(result), 60);

      res.json(result);
    } catch (error) {
      next(error);
    }
  };

  getAvailableTimeSlots = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const { restaurantId, partySize, date, duration } = req.query;

      const slots = await this.service.getAvailableTimeSlots(
        parseInt(restaurantId as string),
        parseInt(partySize as string),
        date as string,
        parseInt((duration as string) || "120")
      );

      res.json({ slots });
    } catch (error) {
      next(error);
    }
  };

  getReservationsByDate = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const restaurantId = parseInt(req.params.restaurantId as string);
      const { date } = req.params;

      const reservations = await this.service.getReservationsByDate(
        restaurantId,
        date as string
      );
      res.json(reservations);
    } catch (error) {
      next(error);
    }
  };

  cancelReservation = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const reservationId = parseInt(req.params.id as string);
      const reservation = await this.service.cancelReservation(reservationId);
      res.json(reservation);
    } catch (error) {
      next(error);
    }
  };
}
