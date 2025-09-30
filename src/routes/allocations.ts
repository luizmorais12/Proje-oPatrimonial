import { FastifyInstance } from "fastify";
import {
  AllocationSchema,
  AllocationCreateSchema,
  AllocationUpdateSchema,
  GetAllocationsQuerySchema,
  PaginatedAllocationsResponseSchema,
  type AllocationDTO,
  type GetAllocationsQuery,
} from "../schemas";
import { allocations } from "../data";
import { saveAllocations } from "../storage";

// helpers
function applyFilters(list: AllocationDTO[], q: GetAllocationsQuery): AllocationDTO[] {
  let arr = list.slice();

  if (q.q && q.q.trim()) {
    const term = q.q.toLowerCase();
    arr = arr.filter(
      (a) =>
        a.titulo.toLowerCase().includes(term) ||
        (a.tags ?? []).some((t) => t.toLowerCase().includes(term))
    );
  }
  if (q.tipo) {
    arr = arr.filter((a) => a.tipo === q.tipo);
  }
  if (q.status) {
    arr = arr.filter((a) => a.status === q.status);
  }

  switch (q.sort ?? "titulo-az") {
    case "valor-desc":
      arr.sort((a, b) => (b.valorAtual ?? 0) - (a.valorAtual ?? 0));
      break;
    case "valor-asc":
      arr.sort((a, b) => (a.valorAtual ?? 0) - (b.valorAtual ?? 0));
      break;
    case "atualizacao-recente":
      arr.sort(
        (a, b) =>
          +new Date(b.ultimaAtualizacao ?? 0) - +new Date(a.ultimaAtualizacao ?? 0)
      );
      break;
    default:
      arr.sort((a, b) => a.titulo.localeCompare(b.titulo));
  }

  return arr;
}

function paginate<T>(list: T[], page: number, pageSize: number) {
  const total = list.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const p = Math.min(Math.max(1, page), totalPages);
  const start = (p - 1) * pageSize;
  const items = list.slice(start, start + pageSize);
  return { items, page: p, pageSize, total, totalPages };
}

export async function allocationsRoutes(app: FastifyInstance) {
  // GET /allocations?{q,tipo,status,sort,page,pageSize}
  app.get("/allocations", async (req, reply) => {
    const query = GetAllocationsQuerySchema.parse(req.query);
    const filtered = applyFilters(allocations, query);
    const { items, page, pageSize, total, totalPages } = paginate(
      filtered,
      query.page ?? 1,
      query.pageSize ?? 12
    );

    const payload = PaginatedAllocationsResponseSchema.parse({
      items,
      page,
      pageSize,
      total,
      totalPages,
    });

    return reply.send(payload);
  });

  // GET /allocations/:id
  app.get("/allocations/:id", async (req, reply) => {
    const id = (req.params as { id: string }).id;
    const item = allocations.find((a) => a.id === id);
    if (!item) return reply.status(404).send({ error: "Not Found" });
    return reply.send(AllocationSchema.parse(item));
  });

  // POST /allocations
  app.post("/allocations", async (req, reply) => {
    const body = AllocationCreateSchema.parse(req.body);
    const id = "a" + Math.random().toString(36).slice(2, 8);
    const now = new Date().toISOString();

    const created: AllocationDTO = {
      id,
      ...body,
      ultimaAtualizacao: now,
    };

    allocations.unshift(created);
    await saveAllocations(allocations);

    return reply.status(201).send(AllocationSchema.parse(created));
  });

  // PATCH /allocations/:id
  app.patch("/allocations/:id", async (req, reply) => {
    const id = (req.params as { id: string }).id;
    const body = AllocationUpdateSchema.parse(req.body);
    const idx = allocations.findIndex((a) => a.id === id);
    if (idx < 0) return reply.status(404).send({ error: "Not Found" });

    const updated: AllocationDTO = {
      ...allocations[idx],
      ...body,
      ultimaAtualizacao: new Date().toISOString(),
    };

    allocations[idx] = updated;
    await saveAllocations(allocations);

    return reply.send(AllocationSchema.parse(updated));
  });

  // DELETE /allocations/:id
  app.delete("/allocations/:id", async (req, reply) => {
    const id = (req.params as { id: string }).id;
    const idx = allocations.findIndex((a) => a.id === id);
    if (idx < 0) return reply.status(404).send({ error: "Not Found" });

    const removed = allocations.splice(idx, 1)[0];
    await saveAllocations(allocations);

    return reply.send({ ok: true, id: removed.id });
  });
}
