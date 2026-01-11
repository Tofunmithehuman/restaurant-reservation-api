import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { Table } from "./Table";
import { Reservation } from "./Reservation";

@Entity()
export class Restaurant {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  name!: string;

  @Column()
  openingTime!: string;

  @Column()
  closingTime!: string;

  @Column({ default: 0 })
  totalTables!: number;

  @OneToMany(() => Table, (table) => table.restaurant, { cascade: true })
  tables!: Table[];

  @OneToMany(() => Reservation, (reservation) => reservation.restaurant)
  reservations!: Reservation[];
}
