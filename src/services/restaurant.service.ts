import { Repository } from "typeorm";
import { AppDataSource } from "../config/database";
import { Restaurant } from "../entities/Restaurant";
import { Table } from "../entities/Table";
import { BadRequestError, NotFoundError } from "../utils/errors";

export class RestaurantService {
  private restaurantRepo: Repository<Restaurant>;
  private tableRepo: Repository<Table>;

  constructor() {
    this.restaurantRepo = AppDataSource.getRepository(Restaurant);
    this.tableRepo = AppDataSource.getRepository(Table);
  }

  async createRestaurant(data: {
    name: string;
    openingTime: string;
    closingTime: string;
  }): Promise<Restaurant> {
    this.validateTimeFormat(data.openingTime);
    this.validateTimeFormat(data.closingTime);

    if (this.isTimeAfter(data.closingTime, data.openingTime) === false) {
      throw new BadRequestError("Closing time must be after opening time");
    }

    const restaurant = this.restaurantRepo.create(data);
    return await this.restaurantRepo.save(restaurant);
  }

  async addTable(
    restaurantId: number,
    data: {
      tableNumber: string;
      capacity: number;
    }
  ): Promise<Table> {
    const restaurant = await this.restaurantRepo.findOne({
      where: { id: restaurantId },
    });
    if (!restaurant) {
      throw new NotFoundError("Restaurant not found");
    }

    if (data.capacity < 1) {
      throw new BadRequestError("Table capacity must be at least 1");
    }

    const existingTable = await this.tableRepo.findOne({
      where: {
        restaurant: { id: restaurantId },
        tableNumber: data.tableNumber,
      },
    });

    if (existingTable) {
      throw new BadRequestError(
        "Table number already exists in this restaurant"
      );
    }

    const table = this.tableRepo.create({
      ...data,
      restaurant,
    });

    const savedTable = await this.tableRepo.save(table);

    restaurant.totalTables += 1;
    await this.restaurantRepo.save(restaurant);

    return savedTable;
  }

  async getRestaurantDetails(
    restaurantId: number,
    date?: string,
    time?: string
  ): Promise<any> {
    const restaurant = await this.restaurantRepo.findOne({
      where: { id: restaurantId },
      relations: ["tables", "tables.reservations"],
    });

    if (!restaurant) {
      throw new NotFoundError("Restaurant not found");
    }

    let availableTables = restaurant.tables;

    if (date && time) {
      availableTables = restaurant.tables.filter((table) => {
        const hasConflict = table.reservations.some((reservation) => {
          if (reservation.reservationDate !== date) return false;
          return this.timeSlotsOverlap(
            time,
            120,
            reservation.reservationTime,
            reservation.durationMinutes
          );
        });
        return !hasConflict;
      });
    }

    return {
      id: restaurant.id,
      name: restaurant.name,
      openingTime: restaurant.openingTime,
      closingTime: restaurant.closingTime,
      totalTables: restaurant.totalTables,
      availableTables: availableTables.map((t) => ({
        id: t.id,
        tableNumber: t.tableNumber,
        capacity: t.capacity,
      })),
    };
  }

  private validateTimeFormat(time: string): void {
    const regex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
    if (!regex.test(time)) {
      throw new BadRequestError(`Invalid time format: ${time}. Expected HH:MM`);
    }
  }

  private isTimeAfter(time1: string, time2: string): boolean {
    const [h1, m1] = time1.split(":").map(Number);
    const [h2, m2] = time2.split(":").map(Number);
    return h1 > h2 || (h1 === h2 && m1 > m2);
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
}
