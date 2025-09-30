import { z } from "zod";

export const AllocationSchema = z.object({
  id: z.string(),
  tipo: z.enum(["Financeira", "Imobilizada"]),
  titulo: z.string(),
  valorAtual: z.number().optional(),
  dataInicio: z.string().optional(),
  ultimaAtualizacao: z.string().optional(),
  status: z.string().optional(),
  progresso: z.object({ atual: z.number(), total: z.number() }).optional(),
  tags: z.array(z.string()).optional(),
});
export type AllocationDTO = z.infer<typeof AllocationSchema>;

export const GetAllocationsQuerySchema = z.object({
  q: z.string().optional(),
  tipo: z.enum(["Financeira", "Imobilizada"]).optional(),
  status: z.string().optional(),
  sort: z.enum(["titulo-az", "valor-desc", "valor-asc", "atualizacao-recente"]).optional(),
  page: z.coerce.number().int().min(1).default(1).optional(),
  pageSize: z.coerce.number().int().min(1).max(100).default(12).optional(),
});
export type GetAllocationsQuery = z.infer<typeof GetAllocationsQuerySchema>;

export const AllocationCreateSchema = z.object({
  tipo: z.enum(["Financeira", "Imobilizada"]),
  titulo: z.string().min(1),
  valorAtual: z.number().nonnegative().optional(),
  dataInicio: z.string().optional(),
  status: z.string().optional(),
  progresso: z.object({ atual: z.number(), total: z.number() }).optional(),
  tags: z.array(z.string()).optional(),
});
export type AllocationCreateDTO = z.infer<typeof AllocationCreateSchema>;

export const AllocationUpdateSchema = z.object({
  valorAtual: z.number().nonnegative().optional(),
  titulo: z.string().optional(),
  status: z.string().optional(),
  progresso: z.object({ atual: z.number(), total: z.number() }).optional(),
  tags: z.array(z.string()).optional(),
});
export type AllocationUpdateDTO = z.infer<typeof AllocationUpdateSchema>;

export const PaginatedAllocationsResponseSchema = z.object({
  items: z.array(AllocationSchema),
  page: z.number(),
  pageSize: z.number(),
  total: z.number(),
  totalPages: z.number(),
});

/** ============ Users (simples) ============ */
export const UserSchema = z.object({
  id: z.string(),
  name: z.string(),
});
export type UserDTO = z.infer<typeof UserSchema>;
export const GetUsersResponseSchema = z.array(UserSchema);

/** ============ History ============ */
export const HistoryItemSchema = z.object({
  id: z.string(),
  allocationId: z.string().optional(),
  kind: z.enum(["alocacao", "simulacao", "seguro", "sistema"]),
  title: z.string(),
  description: z.string().optional(),
  date: z.string(), // ISO
});
export type HistoryItemDTO = z.infer<typeof HistoryItemSchema>;

export const GetHistoryQuerySchema = z.object({
  allocationId: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20).optional(),
});
export type GetHistoryQuery = z.infer<typeof GetHistoryQuerySchema>;

export const PaginatedHistorySchema = z.object({
  items: z.array(HistoryItemSchema),
  page: z.number(),
  limit: z.number(),
  total: z.number(),
  totalPages: z.number(),
});

/** ============ Simulations ============ */
export const SimulationSchema = z.object({
  id: z.string(),
  data: z.string(),              // ISO data da versão
  patrimonioFinal: z.number(),
  idadeAposentadoria: z.number(),
  rotulo: z.string(),
});
export type SimulationDTO = z.infer<typeof SimulationSchema>;

export const SimulationCreateSchema = z.object({
  data: z.string().default(() => new Date().toISOString()),
  patrimonioFinal: z.number(),
  idadeAposentadoria: z.number(),
  rotulo: z.string().min(1),
});
export type SimulationCreateDTO = z.infer<typeof SimulationCreateSchema>;

export const PaginatedSimulationsSchema = z.object({
  items: z.array(SimulationSchema),
  page: z.number(),
  limit: z.number(),
  total: z.number(),
  totalPages: z.number(),
});

export const GetSimulationsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20).optional(),
});
export type GetSimulationsQuery = z.infer<typeof GetSimulationsQuerySchema>;
