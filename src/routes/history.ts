import { FastifyInstance } from "fastify";
import {
  GetHistoryQuerySchema,
  PaginatedHistorySchema,
  HistoryItemSchema,
  type HistoryItemDTO,
  type GetHistoryQuery,
} from "../schemas.js";
import { historySeed } from "../data.js";
import { loadHistory, saveHistory } from "../storage.js";

let history: HistoryItemDTO[] = historySeed;

function paginate<T>(list: T[], page: number, limit: number) {
  const total = list.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const p = Math.min(Math.max(1, page), totalPages);
  const start = (p - 1) * limit;
  const items = list.slice(start, start + limit);
  return { items, page: p, limit, total, totalPages };
}

export async function historyRoutes(app: FastifyInstance) {
  // carrega do arquivo se existir
  const loaded = await loadHistory();
  if (loaded) history = loaded;

  // GET /history?allocationId=&page=&limit=
  app.get("/history", async (req, reply) => {
    const q = GetHistoryQuerySchema.parse(req.query);
    let list = history.slice().sort((a, b) => +new Date(b.date) - +new Date(a.date));
    if (q.allocationId) {
      list = list.filter((h) => h.allocationId === q.allocationId);
    }
    const { items, page, limit, total, totalPages } = paginate(list, q.page ?? 1, q.limit ?? 20);
    return reply.send(PaginatedHistorySchema.parse({ items, page, limit, total, totalPages }));
  });

  // (opcional) POST /history  — registrar evento
  app.post("/history", async (req, reply) => {
    const body = HistoryItemSchema.omit({ id: true }).partial({ date: true }).parse(req.body);
    const created: HistoryItemDTO = {
      id: "h" + Math.random().toString(36).slice(2, 8),
      date: body.date ?? new Date().toISOString(),
      title: body.title!,
      kind: body.kind!,
      description: body.description,
      allocationId: body.allocationId,
    };
    history.unshift(created);
    await saveHistory(history);
    return reply.status(201).send(HistoryItemSchema.parse(created));
  });
}
