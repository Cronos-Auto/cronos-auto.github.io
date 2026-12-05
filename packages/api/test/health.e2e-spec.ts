import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/prisma/prisma.service";
import { configureApp } from "../src/setup";

describe("Health (e2e)", () => {
  let app: INestApplication;
  const prisma = { $queryRaw: jest.fn(), $disconnect: jest.fn() };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue(prisma)
      .compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("GET /api/health responde ok", async () => {
    await request(app.getHttpServer()).get("/api/health").expect(200, { status: "ok" });
  });

  it("GET /api/health/db responde ok com banco disponível", async () => {
    prisma.$queryRaw.mockResolvedValueOnce([{ "?column?": 1 }]);
    await request(app.getHttpServer()).get("/api/health/db").expect(200, { status: "ok" });
  });

  it("GET /api/health/db responde 503 sem vazar o erro do banco", async () => {
    prisma.$queryRaw.mockRejectedValueOnce(new Error("connect ECONNREFUSED db.interno:5432"));
    const res = await request(app.getHttpServer()).get("/api/health/db").expect(503);
    expect(JSON.stringify(res.body)).not.toContain("db.interno");
  });

  it("CORS só libera a origem do app", async () => {
    const ok = await request(app.getHttpServer())
      .get("/api/health")
      .set("Origin", "http://app.teste");
    expect(ok.headers["access-control-allow-origin"]).toBe("http://app.teste");

    const outra = await request(app.getHttpServer())
      .get("/api/health")
      .set("Origin", "http://malicioso.teste");
    // With a fixed origin, the cors package always answers the allowed one;
    // the browser then blocks any page whose origin differs.
    expect(outra.headers["access-control-allow-origin"]).toBe("http://app.teste");
  });

  it("rotas fora do prefixo /api não existem", async () => {
    await request(app.getHttpServer()).get("/health").expect(404);
  });
});
