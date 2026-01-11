import { Request, Response, NextFunction } from "express";
import { BadRequestError } from "../utils/errors";

export const validateRestaurant = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { name, openingTime, closingTime } = req.body;

  if (!name || typeof name !== "string" || name.trim().length === 0) {
    throw new BadRequestError("Restaurant name is required");
  }

  if (!openingTime || !closingTime) {
    throw new BadRequestError("Opening and closing times are required");
  }

  next();
};

export const validateTable = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { tableNumber, capacity } = req.body;

  if (!tableNumber || typeof tableNumber !== "string") {
    throw new BadRequestError("Table number is required");
  }

  if (!capacity || typeof capacity !== "number" || capacity < 1) {
    throw new BadRequestError("Valid table capacity is required");
  }

  next();
};

export const validateReservation = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    restaurantId,
    customerName,
    customerPhone,
    partySize,
    reservationDate,
    reservationTime,
    durationMinutes,
  } = req.body;

  if (!restaurantId || typeof restaurantId !== "number") {
    throw new BadRequestError("Valid restaurant ID is required");
  }

  if (!customerName || typeof customerName !== "string") {
    throw new BadRequestError("Customer name is required");
  }

  if (!customerPhone || typeof customerPhone !== "string") {
    throw new BadRequestError("Customer phone is required");
  }

  if (!partySize || typeof partySize !== "number" || partySize < 1) {
    throw new BadRequestError("Valid party size is required");
  }

  if (!reservationDate || !reservationTime) {
    throw new BadRequestError("Reservation date and time are required");
  }

  if (
    !durationMinutes ||
    typeof durationMinutes !== "number" ||
    durationMinutes < 30
  ) {
    throw new BadRequestError("Duration must be at least 30 minutes");
  }

  next();
};
