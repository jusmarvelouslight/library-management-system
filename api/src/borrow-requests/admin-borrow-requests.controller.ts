import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Patch,
  Query,
  UseGuards,
} from "@nestjs/common";
import { BorrowStatus, Role } from "../generated/prisma/client.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { RolesGuard } from "../auth/roles.guard.js";
import { Roles } from "../auth/roles.decorator.js";
import { BorrowRequestsService } from "./borrow-requests.service.js";
import { UpdateBorrowRequestDto } from "./dto/update-borrow-request.dto.js";

@Controller("admin/borrow-requests")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.LIBRARIAN)
export class AdminBorrowRequestsController {
  constructor(private readonly service: BorrowRequestsService) {}

  @Get()
  findAll(
    @Query("page", new ParseIntPipe({ optional: true })) page?: number,
    @Query("limit", new ParseIntPipe({ optional: true })) limit?: number,
  ) {
    return this.service.findAdminList(page, limit);
  }

  @Get(":id")
  findOne(@Param("id", ParseUUIDPipe) id: string) {
    return this.service.findAdminOne(id);
  }

  @Patch(":id")
  update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateBorrowRequestDto,
  ) {
    return this.service.updateStatus(id, dto.status as BorrowStatus);
  }
}
