import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";

@Injectable()
export class SpacesService {
  constructor(private readonly prisma: PrismaService) {}

  findAvailable() {
    return this.prisma.space.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        description: true,
        capacity: true,
        isActive: true,
      },
      orderBy: { name: "asc" },
    });
  }
}
