import { validateEnv } from "./env";

describe("validateEnv", () => {
  it("aplica os valores padrão", () => {
    const env = validateEnv({ DATABASE_URL: "postgresql://x" });
    expect(env.API_PORT).toBe(4201);
    expect(env.NODE_ENV).toBe("development");
    expect(env.APP_ORIGIN).toBe("http://localhost:4202");
  });

  it("converte API_PORT para número", () => {
    expect(validateEnv({ DATABASE_URL: "postgresql://x", API_PORT: "5000" }).API_PORT).toBe(5000);
  });

  it("falha sem DATABASE_URL", () => {
    expect(() => validateEnv({})).toThrow(/DATABASE_URL/);
  });

  it("falha com APP_ORIGIN inválida", () => {
    expect(() => validateEnv({ DATABASE_URL: "postgresql://x", APP_ORIGIN: "nao-e-url" })).toThrow(
      /APP_ORIGIN/,
    );
  });
});
