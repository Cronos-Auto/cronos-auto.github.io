import { z } from "zod";

// Every variable the API reads lives here. Validated once at boot: a missing
// or malformed secret stops the process instead of failing at first use.
export const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  API_PORT: z.coerce.number().int().positive().default(4201),
  DATABASE_URL: z.string().min(1, "DATABASE_URL é obrigatória"),
  // Origin of packages/app. The only origin CORS accepts.
  APP_ORIGIN: z.url().default("http://localhost:4202"),
});

export type Env = z.infer<typeof envSchema>;

export function validateEnv(raw: Record<string, unknown>): Env {
  const result = envSchema.safeParse(raw);
  if (!result.success) {
    const issues = result.error.issues
      .map((i) => `  - ${i.path.join(".")}: ${i.message}`)
      .join("\n");
    throw new Error(`Variáveis de ambiente inválidas:\n${issues}`);
  }
  return result.data;
}
