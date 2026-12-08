import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { BorrowStatus, Prisma } from "../generated/prisma/client.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { CreateBorrowRequestDto } from "./dto/create-borrow-request.dto.js";
import { calculateFine } from "./fine-calculator.js";

const DEFAULT_BORROW_PERIOD_DAYS = 14;
const DEFAULT_FINE_RATE_PER_DAY = "50.00";

function configuredPositiveInteger(value: string | undefined, fallback: number) {
  if (value === undefined || value.trim() === "") return fallback;
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new Error("BORROW_PERIOD_DAYS must be a positive integer");
  }
  return parsed;
}

function configuredFineRate(): string {
  const configured = process.env.FINE_RATE_PER_DAY ?? DEFAULT_FINE_RATE_PER_DAY;
  const rate = Number(configured);
  if (!Number.isFinite(rate) || rate < 0 || !/^\d+(\.\d{1,2})?$/.test(configured)) {
    throw new Error("FINE_RATE_PER_DAY must be a non-negative amount with at most two decimals");
  }
  return configured;
}

function addCalendarDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}

const ALLOWED_TRANSITIONS: Record<BorrowStatus, BorrowStatus[]> = {
  PENDING: [BorrowStatus.APPROVED, BorrowStatus.REJECTED],
  APPROVED: [BorrowStatus.BORROWED, BorrowStatus.REJECTED],
  REJECTED: [],
  BORROWED: [BorrowStatus.RETURNED],
  RETURNED: [],
};

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateBorrowRequestDto) {
    const book = await this.prisma.book.findUnique({
      where: { id: dto.bookId },
      select: { id: true },
    });
    if (!book) throw new NotFoundException("Book not found in the catalogue");

    return this.prisma.borrowRequest.create({
      data: {
        userId,
        bookId: book.id,
        status: BorrowStatus.PENDING,
      },
      include: {
        book: { select: { id: true, title: true, author: true } },
      },
    });
  }

  async updateStatus(id: string, nextStatus: BorrowStatus) {
    return this.prisma.$transaction(async (tx) => {
      const current = await tx.borrowRequest.findUnique({ where: { id } });
      if (!current) throw new NotFoundException("Borrow request not found");

      if (!ALLOWED_TRANSITIONS[current.status].includes(nextStatus)) {
        throw new BadRequestException(
          `Cannot change a borrow request from ${current.status} to ${nextStatus}`,
        );
      }

      const now = new Date();
      const data: Prisma.BorrowRequestUpdateManyMutationInput = {
        status: nextStatus,
      };

      if (nextStatus === BorrowStatus.BORROWED) {
        const days = configuredPositiveInteger(
          process.env.BORROW_PERIOD_DAYS,
          DEFAULT_BORROW_PERIOD_DAYS,
        );
        data.dueDate = addCalendarDays(now, days);
        data.returnDate = null;
        data.fine = new Prisma.Decimal("0.00");
      }

      if (nextStatus === BorrowStatus.RETURNED) {
        if (!current.dueDate) {
          throw new BadRequestException(
            "This borrowing record has no due date and cannot be returned",
          );
        }
        const rate = configuredFineRate();
        const amount = calculateFine(current.dueDate, now, rate);
        data.returnDate = now;
        data.fine = new Prisma.Decimal(amount.toFixed(2));
      }

      // Compare-and-set prevents two concurrent librarian updates from
      // overwriting one another after both read the same old status.
      const changed = await tx.borrowRequest.updateMany({
        where: { id, status: current.status },
        data,
      });
      if (changed.count !== 1) {
        throw new ConflictException(
          "This borrowing request changed during the update. Refresh and try again.",
        );
      }

      return tx.borrowRequest.findUniqueOrThrow({
        where: { id },
        include: {
          book: { select: { id: true, title: true, author: true } },
          user: { select: { id: true, name: true, email: true } },
        },
      });
    });
  }

  async findAdminList(page = 1, limit = 20) {
    const safePage = Math.max(1, page);
    const safeLimit = Math.min(100, Math.max(1, limit));
    const where: Prisma.BorrowRequestWhereInput = {};
    const [data, total] = await this.prisma.$transaction([
      this.prisma.borrowRequest.findMany({
        where,
        include: {
          book: { select: { id: true, title: true, author: true, isbn: true } },
          user: { select: { id: true, name: true, email: true } },
        },
        orderBy: { requestedAt: "desc" },
        skip: (safePage - 1) * safeLimit,
        take: safeLimit,
      }),
      this.prisma.borrowRequest.count({ where }),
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
    const request = await this.prisma.borrowRequest.findUnique({
      where: { id },
      include: {
        book: { select: { id: true, title: true, author: true, isbn: true } },
        user: { select: { id: true, name: true, email: true } },
      },
    });
    if (!request) throw new NotFoundException("Borrow request not found");
    return request;
  }
}
