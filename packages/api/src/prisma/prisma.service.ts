import { Injectable, type OnModuleDestroy } from "@nestjs/common";
import { PrismaClient } from "@prisma/client";

// Connects lazily on the first query, so the API boots (and /api/health
// answers) even while the database is unreachable.
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleDestroy {
  constructor() {
    super({
      log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
    });
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
