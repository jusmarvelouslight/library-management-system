import { Body, Controller, Post, Req, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { CreateBookingDto } from "./dto/create-booking.dto.js";
import { BookingsService } from "./bookings.service.js";

@Controller("bookings")
@UseGuards(JwtAuthGuard)
export class BookingsController {
  constructor(private readonly service: BookingsService) {}

  @Post()
  create(
    @Req() req: { user: { id: string } },
    @Body() dto: CreateBookingDto,
  ) {
    return this.service.create(req.user.id, dto);
  }
}
