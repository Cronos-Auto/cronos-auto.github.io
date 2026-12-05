import type { INestApplication } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import helmet from "helmet";
import type { Env } from "./config/env";

// Shared by main.ts and the e2e tests, so tests run the same HTTP setup
// as production.
export function configureApp(app: INestApplication): void {
  const config = app.get<ConfigService<Env, true>>(ConfigService);

  app.setGlobalPrefix("api");
  app.use(helmet());
  app.enableCors({
    origin: config.get("APP_ORIGIN", { infer: true }),
    credentials: true,
  });
  app.enableShutdownHooks();
}
