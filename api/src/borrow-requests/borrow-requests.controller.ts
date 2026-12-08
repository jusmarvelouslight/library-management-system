import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";
import { BorrowRequestsService } from "./borrow-requests.service.js";
import { CreateBorrowRequestDto } from "./dto/create-borrow-request.dto.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";

@Controller("borrow-requests")
@UseGuards(JwtAuthGuard)
export class BorrowRequestsController {
  constructor(private readonly service: BorrowRequestsService) {}

  @Post()
  create(
    @Req() req: { user: { id: string } },
    @Body() dto: CreateBorrowRequestDto,
  ) {
    return this.service.create(req.user.id, dto);
  }
}
