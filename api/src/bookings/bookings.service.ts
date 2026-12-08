import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { BookingStatus, Prisma } from "../generated/prisma/client.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { CreateBookingDto } from "./dto/create-booking.dto.js";

const SPACE_RESERVING_STATUSES: BookingStatus[] = [
  BookingStatus.PENDING,
  BookingStatus.CONFIRMED,
];

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateBookingDto) {
    const startAt = new Date(dto.startAt);
    const endAt = new Date(dto.endAt);
    const now = new Date();

    if (Number.isNaN(startAt.getTime()) || Number.isNaN(endAt.getTime())) {
      throw new BadRequestException("Start and end must be valid datetimes");
    }
    if (endAt <= startAt) {
      throw new BadRequestException("Booking end must be later than its start");
    }
    if (startAt < now) {
      throw new BadRequestException("Bookings cannot start in the past");
    }

    try {
      return await this.prisma.$transaction(
        async (tx) => {
          const space = await tx.space.findUnique({
            where: { id: dto.spaceId },
            select: { id: true, isActive: true },
          });
          if (!space) throw new NotFoundException("Library space not found");
          if (!space.isActive) {
            throw new BadRequestException("This library space is not available");
          }

          // Required half-open interval overlap check:
          // existing.startAt < requested.endAt AND existing.endAt > requested.startAt.
          const conflict = await tx.booking.findFirst({
            where: {
              spaceId: space.id,
              status: { in: SPACE_RESERVING_STATUSES },
              startAt: { lt: endAt },
              endAt: { gt: startAt },
            },
            select: { id: true },
          });
          if (conflict) {
            throw new ConflictException("This space is already booked for that time");
          }

          return tx.booking.create({
            data: {
              userId,
              spaceId: space.id,
              startAt,
              endAt,
              status: BookingStatus.PENDING,
            },
            include: {
              space: { select: { id: true, name: true, capacity: true } },
            },
          });
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2034"
      ) {
        throw new ConflictException(
          "The space availability changed while booking. Please try another time.",
        );
      }
      throw error;
    }
  }

  async findAdminList(page = 1, limit = 20) {
    const safePage = Math.max(1, page);
    const safeLimit = Math.min(100, Math.max(1, limit));
    const where: Prisma.BookingWhereInput = {};
    const [data, total] = await this.prisma.$transaction([
      this.prisma.booking.findMany({
        where,
        include: {
          space: { select: { id: true, name: true, capacity: true } },
          user: { select: { id: true, name: true, email: true } },
        },
        orderBy: { startAt: "desc" },
        skip: (safePage - 1) * safeLimit,
        take: safeLimit,
      }),
      this.prisma.booking.count({ where }),
    ]);
    return {
      data,
      meta: {
        total,
        page: safePage,
        limit: safeLimit,
        totalPages: Math.ceil(total / safeLimit),
      },
    };
  }

  async findAdminOne(id: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: {
        space: { select: { id: true, name: true, capacity: true } },
        user: { select: { id: true, name: true, email: true } },
      },
    });
    if (!booking) throw new NotFoundException("Booking not found");
    return booking;
  }
}
