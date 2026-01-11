import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
} from "typeorm";
import { Restaurant } from "./Restaurant";
import { Reservation } from "./Reservation";

@Entity()
export class Table {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  tableNumber!: string;

  @Column()
  capacity!: number;

  @ManyToOne(() => Restaurant, (restaurant) => restaurant.tables, {
    onDelete: "CASCADE",
  })
  restaurant!: Restaurant;

  @OneToMany(() => Reservation, (reservation) => reservation.table)
  reservations!: Reservation[];
}
