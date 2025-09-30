// src/server.ts
import Fastify, {
  type FastifyError,
  type FastifyReply,
  type FastifyRequest,
} from "fastify";
import cors from "@fastify/cors";
import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";

import { allocationsRoutes } from "./routes/allocations.js";
import { historyRoutes } from "./routes/history.js";
import { simulationsRoutes } from "./routes/simulations.js";
import { usersRoutes } from "./routes/users.js";

import {
  ensureDataDir,
  loadAllocations,
  saveAllocations,
} from "./storage.js";
import { allocations as seedAllocations } from "./data.js";

// Error handler padronizado
function registerErrorHandler(app: ReturnType<typeof Fastify>) {
  app.setErrorHandler(
    (err: FastifyError, _req: FastifyRequest, reply: FastifyReply) => {
      const status = (err as any).statusCode ?? 500;
      const code = (err as any).code ?? "INTERNAL_ERROR";
      const message =
        (err as any).message ?? "Ocorreu um erro ao processar sua solicitação.";

      app.log.error({ err }, "request failed");

      reply.status(status).send({
        ok: false,
        error: {
          code,
          message,
          details: (err as any).issues ?? undefined,
        },
      });
    }
  );
}

async function bootstrap() {
  const app = Fastify({ logger: true });

  // CORS
  const origin =
    process.env.FRONT_ORIGIN?.split(",").map((s) => s.trim()) ??
    ["http://localhost:3000"];

  await app.register(cors, {
    origin,
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
  });

  // Error handler
  registerErrorHandler(app);

  // Swagger/OpenAPI
  await app.register(swagger, {
    openapi: {
      info: { title: "Anka API", version: "1.0.0" },
      servers: [{ url: "http://localhost:" + (process.env.PORT ?? 3001) }],
    },
  });
  await app.register(swaggerUi, { routePrefix: "/docs" });

  // Health + raiz (docs)
  app.get("/health", async () => ({ ok: true }));
  app.get("/", async () => ({
    name: "Anka API",
    version: "1.0.0",
    health: "/health",
    endpoints: {
      allocations: {
        list: "GET /allocations",
        update: "PATCH /allocations/:id  { valorAtual:number }",
      },
      history: "GET /history",
      simulations: "GET /simulations",
      users: "GET /users",
    },
  }));

  // Persistência em arquivo
  await ensureDataDir();
  const loaded = await loadAllocations();
  if (!loaded) {
    await saveAllocations(seedAllocations);
    app.log.info("Seed de allocations salvo em data/allocations.json");
  } else {
    seedAllocations.splice(0, seedAllocations.length, ...loaded);
    app.log.info(`Carregadas ${loaded.length} allocations do arquivo`);
  }

  // Rotas
  await app.register(allocationsRoutes);
  await app.register(historyRoutes);
  await app.register(simulationsRoutes);
  await app.register(usersRoutes);

  const PORT = Number(process.env.PORT ?? 3001);
  await app.listen({ port: PORT, host: "0.0.0.0" });
  app.log.info(`🚀 API on http://localhost:${PORT}`);
}

bootstrap().catch((err) => {
  console.error(err);
  process.exit(1);
});
