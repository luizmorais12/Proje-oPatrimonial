import { FastifyInstance } from "fastify";
import {
  SimulationSchema,
  SimulationCreateSchema,
  PaginatedSimulationsSchema,
  GetSimulationsQuerySchema,
  type SimulationDTO,
} from "../schemas.js";
import { simulationsSeed } from "../data.js";
import { loadSimulations, saveSimulations } from "../storage.js";

let simulations: SimulationDTO[] = simulationsSeed;

function paginate<T>(list: T[], page: number, limit: number) {
  const total = list.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const p = Math.min(Math.max(1, page), totalPages);
  const start = (p - 1) * limit;
  const items = list.slice(start, start + limit);
  return { items, page: p, limit, total, totalPages };
}

export async function simulationsRoutes(app: FastifyInstance) {
  const loaded = await loadSimulations();
  if (loaded) simulations = loaded;

  // GET /simulations?page=&limit=
  app.get("/simulations", async (req, reply) => {
    const q = GetSimulationsQuerySchema.parse(req.query);
    const list = simulations.slice().sort((a, b) => +new Date(b.data) - +new Date(a.data));
    const { items, page, limit, total, totalPages } = paginate(list, q.page ?? 1, q.limit ?? 20);
    return reply.send(PaginatedSimulationsSchema.parse({ items, page, limit, total, totalPages }));
  });

  // GET /simulations/:id
  app.get("/simulations/:id", async (req, reply) => {
    const id = (req.params as { id: string }).id;
    const found = simulations.find((s) => s.id === id);
    if (!found) return reply.status(404).send({ error: "Not Found" });
    return reply.send(SimulationSchema.parse(found));
  });

  // POST /simulations
  app.post("/simulations", async (req, reply) => {
    const body = SimulationCreateSchema.parse(req.body);
    const created: SimulationDTO = {
      id: "v" + Math.random().toString(36).slice(2, 8),
      ...body,
    };
    simulations.unshift(created);
    await saveSimulations(simulations);
    return reply.status(201).send(SimulationSchema.parse(created));
  });
}
