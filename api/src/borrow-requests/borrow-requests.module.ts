import { Module } from "@nestjs/common";
import { BorrowRequestsController } from "./borrow-requests.controller.js";
import { AdminBorrowRequestsController } from "./admin-borrow-requests.controller.js";
import { BorrowRequestsService } from "./borrow-requests.service.js";

@Module({
  controllers: [BorrowRequestsController, AdminBorrowRequestsController],
  providers: [BorrowRequestsService],
  exports: [BorrowRequestsService],
})
export class BorrowRequestsModule {}
