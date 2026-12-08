import { Module } from "@nestjs/common";
import { BookingsController } from "./bookings.controller.js";
import { AdminBookingsController } from "./admin-bookings.controller.js";
import { BookingsService } from "./bookings.service.js";

@Module({
  controllers: [BookingsController, AdminBookingsController],
  providers: [BookingsService],
  exports: [BookingsService],
})
export class BookingsModule {}
