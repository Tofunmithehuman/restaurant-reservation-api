import request from "supertest";
import app from "../src/index";
import { AppDataSource } from "../src/config/database";

describe("Restaurant Reservation System Integration Tests", () => {
  let restaurantId: number;

  beforeAll(async () => {
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
    }
  });

  afterAll(async () => {
    await AppDataSource.destroy();
  });

  it("should create a new restaurant", async () => {
    const response = await request(app).post("/api/restaurants").send({
      name: "Tallie Bistro",
      openingTime: "10:00",
      closingTime: "22:00",
    });

    expect(response.status).toBe(201);
    expect(response.body.name).toBe("Tallie Bistro");
    restaurantId = response.body.id;
  });

  it("should add a table to the restaurant", async () => {
    const response = await request(app)
      .post(`/api/restaurants/${restaurantId}/tables`)
      .send({
        tableNumber: "T1",
        capacity: 4,
      });

    expect(response.status).toBe(201);
    expect(response.body.capacity).toBe(4);
  });

  it("should fail when party size exceeds table capacity", async () => {
    const response = await request(app).post("/api/reservations").send({
      restaurantId,
      customerName: "John Doe",
      customerPhone: "1234567890",
      partySize: 6,
      reservationDate: "2024-12-01",
      reservationTime: "19:00",
      durationMinutes: 60,
    });

    expect(response.status).toBe(400);
    expect(response.body.error).toContain("No available tables");
  });

  it("should fail if reservation is outside operating hours", async () => {
    const response = await request(app).post("/api/reservations").send({
      restaurantId,
      customerName: "Late Night",
      customerPhone: "1234567890",
      partySize: 2,
      reservationDate: "2024-12-01",
      reservationTime: "23:00",
      durationMinutes: 60,
    });

    expect(response.status).toBe(400);
    expect(response.body.error).toContain("operating hours");
  });

  it("should prevent overlapping reservations for the same table", async () => {
    await request(app).post("/api/reservations").send({
      restaurantId,
      customerName: "First Party",
      customerPhone: "1112223333",
      partySize: 2,
      reservationDate: "2024-12-01",
      reservationTime: "19:00",
      durationMinutes: 120,
    });

    const response = await request(app).post("/api/reservations").send({
      restaurantId,
      customerName: "Second Party",
      customerPhone: "4445556666",
      partySize: 2,
      reservationDate: "2024-12-01",
      reservationTime: "20:00",
      durationMinutes: 60,
    });

    expect(response.status).toBe(400);
    expect(response.body.error).toContain("No available tables");
  });

  it("should return available time slots for a specific date", async () => {
    const response = await request(app).get("/api/reservations/slots").query({
      restaurantId,
      partySize: 2,
      date: "2024-12-02",
    });

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body.slots)).toBe(true);
    expect(response.body.slots.length).toBeGreaterThan(0);
  });
});
