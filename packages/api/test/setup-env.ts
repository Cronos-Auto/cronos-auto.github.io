// Runs before every test file. ConfigModule validates the environment as
// soon as app.module is imported, so test values must exist before that.
process.env.NODE_ENV = "test";
process.env.DATABASE_URL ??= "postgresql://teste";
process.env.APP_ORIGIN = "http://app.teste";
