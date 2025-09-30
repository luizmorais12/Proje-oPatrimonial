import Fastify from "fastify";

async function main() {
  const app = Fastify({ logger: true });
  app.get("/health", async () => ({ ok: true }));
  const port = Number(process.env.PORT ?? 3001);
  await app.listen({ port, host: "0.0.0.0" });
  console.log("✅ quickcheck on http://localhost:" + port);
}

main().catch((e) => {
  console.error("❌ quickcheck failed:", e);
  process.exit(1);
});
