import { DataSource } from "typeorm";
import { Restaurant } from "../entities/Restaurant";
import { Table } from "../entities/Table";
import { Reservation } from "../entities/Reservation";

export const AppDataSource = new DataSource({
  type: "sqlite",
  database: process.env.NODE_ENV === "test" ? ":memory:" : "database.sqlite",
  synchronize: true,
  logging: process.env.NODE_ENV === "development",
  entities: [Restaurant, Table, Reservation],
});
