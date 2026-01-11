import { Reservation } from "../entities/Reservation";

export const sendConfirmation = async (
  reservation: Reservation
): Promise<void> => {
  console.log("=".repeat(50));
  console.log("📧 RESERVATION CONFIRMATION");
  console.log("=".repeat(50));
  console.log(`To: ${reservation.customerName}`);
  console.log(`Phone: ${reservation.customerPhone}`);
  console.log(`Date: ${reservation.reservationDate}`);
  console.log(`Time: ${reservation.reservationTime}`);
  console.log(`Party Size: ${reservation.partySize}`);
  console.log(`Duration: ${reservation.durationMinutes} minutes`);
  console.log(`Status: ${reservation.status}`);
  console.log("=".repeat(50));
};
