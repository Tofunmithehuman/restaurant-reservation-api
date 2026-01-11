import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";
import { Restaurant } from "./Restaurant";
import { Table } from "./Table";

export enum ReservationStatus {
  PENDING = "pending",
  CONFIRMED = "confirmed",
  COMPLETED = "completed",
  CANCELLED = "cancelled",
}

@Entity()
export class Reservation {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  customerName!: string;

  @Column()
  customerPhone!: string;

  @Column()
  partySize!: number;

  @Column()
  reservationDate!: string;

  @Column()
  reservationTime!: string;

  @Column()
  durationMinutes!: number;

  @Column({
    type: "text",
    default: ReservationStatus.PENDING,
  })
  status!: ReservationStatus;

  @ManyToOne(() => Restaurant, (restaurant) => restaurant.reservations, {
    onDelete: "CASCADE",
  })
  restaurant!: Restaurant;

  @ManyToOne(() => Table, (table) => table.reservations, {
    onDelete: "CASCADE",
  })
  table!: Table;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
