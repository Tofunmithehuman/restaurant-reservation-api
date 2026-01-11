import { Repository } from "typeorm";
import { AppDataSource } from "../config/database";
import { Reservation, ReservationStatus } from "../entities/Reservation";
import { Restaurant } from "../entities/Restaurant";
import { Table } from "../entities/Table";
import { BadRequestError, NotFoundError } from "../utils/errors";
import { deleteFromCache } from "../config/redis";
import { sendConfirmation } from "../utils/notifications";

export class ReservationService {
  private reservationRepo: Repository<Reservation>;
  private restaurantRepo: Repository<Restaurant>;
  private tableRepo: Repository<Table>;

  constructor() {
    this.reservationRepo = AppDataSource.getRepository(Reservation);
    this.restaurantRepo = AppDataSource.getRepository(Restaurant);
    this.tableRepo = AppDataSource.getRepository(Table);
  }

  async createReservation(data: {
    restaurantId: number;
    customerName: string;
    customerPhone: string;
    partySize: number;
    reservationDate: string;
    reservationTime: string;
    durationMinutes: number;
  }): Promise<Reservation> {
    const restaurant = await this.restaurantRepo.findOne({
      where: { id: data.restaurantId },
    });

    if (!restaurant) {
      throw new NotFoundError("Restaurant not found");
    }

    this.validateOperatingHours(
      data.reservationTime,
      data.durationMinutes,
      restaurant.openingTime,
      restaurant.closingTime
    );

    const table = await this.findAvailableTable(
      data.restaurantId,
      data.partySize,
      data.reservationDate,
      data.reservationTime,
      data.durationMinutes
    );

    if (!table) {
      throw new BadRequestError(
        "No available tables for the requested party size and time"
      );
    }

    const reservation = this.reservationRepo.create({
      ...data,
      restaurant,
      table,
      status: ReservationStatus.PENDING,
    });

    const savedReservation = await this.reservationRepo.save(reservation);

    await deleteFromCache(`availability:${data.restaurantId}:*`);
    await sendConfirmation(savedReservation);

    return savedReservation;
  }

  async findAvailableTable(
    restaurantId: number,
    partySize: number,
    date: string,
    time: string,
    duration: number
  ): Promise<Table | null> {
    const tables = await this.tableRepo.find({
      where: { restaurant: { id: restaurantId } },
      relations: ["reservations"],
    });

    const suitableTables = tables
      .filter((table) => table.capacity >= partySize)
      .sort((a, b) => a.capacity - b.capacity);

    for (const table of suitableTables) {
      const hasConflict = table.reservations.some((reservation) => {
        if (reservation.reservationDate !== date) return false;
        if (reservation.status === ReservationStatus.CANCELLED) return false;

        return this.timeSlotsOverlap(
          time,
          duration,
          reservation.reservationTime,
          reservation.durationMinutes
        );
      });

      if (!hasConflict) {
        return table;
      }
    }

    return null;
  }

  async getAvailableTimeSlots(
    restaurantId: number,
    partySize: number,
    date: string,
    slotDuration: number = 120
  ): Promise<string[]> {
    const restaurant = await this.restaurantRepo.findOne({
      where: { id: restaurantId },
    });

    if (!restaurant) {
      throw new NotFoundError("Restaurant not found");
    }

    const slots: string[] = [];
    const openMinutes = this.timeToMinutes(restaurant.openingTime);
    const closeMinutes = this.timeToMinutes(restaurant.closingTime);

    for (
      let minutes = openMinutes;
      minutes + slotDuration <= closeMinutes;
      minutes += 30
    ) {
      const timeSlot = this.minutesToTime(minutes);
      const table = await this.findAvailableTable(
        restaurantId,
        partySize,
        date,
        timeSlot,
        slotDuration
      );

      if (table) {
        slots.push(timeSlot);
      }
    }

    return slots;
  }

  async getReservationsByDate(
    restaurantId: number,
    date: string
  ): Promise<Reservation[]> {
    return await this.reservationRepo.find({
      where: {
        restaurant: { id: restaurantId },
        reservationDate: date,
      },
      relations: ["table", "restaurant"],
      order: { reservationTime: "ASC" },
    });
  }

  async cancelReservation(reservationId: number): Promise<Reservation> {
    const reservation = await this.reservationRepo.findOne({
      where: { id: reservationId },
      relations: ["restaurant"],
    });

    if (!reservation) {
      throw new NotFoundError("Reservation not found");
    }

    if (reservation.status === ReservationStatus.CANCELLED) {
      throw new BadRequestError("Reservation already cancelled");
    }

    reservation.status = ReservationStatus.CANCELLED;
    const updated = await this.reservationRepo.save(reservation);

    await deleteFromCache(`availability:${reservation.restaurant.id}:*`);

    return updated;
  }

  private validateOperatingHours(
    reservationTime: string,
    duration: number,
    openingTime: string,
    closingTime: string
  ): void {
    const resStart = this.timeToMinutes(reservationTime);
    const resEnd = resStart + duration;
    const opening = this.timeToMinutes(openingTime);
    const closing = this.timeToMinutes(closingTime);

    if (resStart < opening || resEnd > closing) {
      throw new BadRequestError(
        `Reservation must be within operating hours (${openingTime} - ${closingTime})`
      );
    }
  }

  private timeSlotsOverlap(
    time1: string,
    duration1: number,
    time2: string,
    duration2: number
  ): boolean {
    const start1 = this.timeToMinutes(time1);
    const end1 = start1 + duration1;
    const start2 = this.timeToMinutes(time2);
    const end2 = start2 + duration2;

    return start1 < end2 && end1 > start2;
  }

  private timeToMinutes(time: string): number {
    const [hours, minutes] = time.split(":").map(Number);
    return hours * 60 + minutes;
  }

  private minutesToTime(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours.toString().padStart(2, "0")}:${mins
      .toString()
      .padStart(2, "0")}`;
  }
}
