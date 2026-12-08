import { Module } from "@nestjs/common";
import { AppController } from "./app.controller.js";
import { AppService } from "./app.service.js";
import { PrismaModule } from "./prisma/prisma.module.js";
import { GenresModule } from "./genres/genres.module.js";
import { BooksModule } from "./books/books.module.js";
import { AuthModule } from "./auth/auth.module.js";
import { UsersModule } from "./users/users.module.js";
import { BorrowRequestsModule } from "./borrow-requests/borrow-requests.module.js";
import { BookingsModule } from "./bookings/bookings.module.js";
import { SpacesModule } from "./spaces/spaces.module.js";

@Module({
  imports: [
    PrismaModule,
    GenresModule,
    BooksModule,
    AuthModule,
    UsersModule,
    BorrowRequestsModule,
    BookingsModule,
    SpacesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
