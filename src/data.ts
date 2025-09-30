import type {
  AllocationDTO,
  HistoryItemDTO,
  SimulationDTO,
  UserDTO,
} from "./schemas.js";

export const allocations: AllocationDTO[] = [
  { id:"a1", tipo:"Financeira",  titulo:"CDB Banco Itaú", valorAtual:1000000, dataInicio:"2024-06-20", ultimaAtualizacao:"2025-06-10", status:"Manual", tags:["Financeira","Manual"] },
  { id:"a2", tipo:"Financeira",  titulo:"CDB Banco C6",  valorAtual:1000000, dataInicio:"2023-06-20", ultimaAtualizacao:"2025-08-10", status:"Manual", tags:["Financeira","Manual"] },
  { id:"a3", tipo:"Imobilizada", titulo:"Apartamento Vila Olímpia", valorAtual:2123800, status:"$ Financiado", progresso:{atual:14, total:200}, tags:["Imobilizada"] },
  { id:"a4", tipo:"Imobilizada", titulo:"Loja", valorAtual:1800000, dataInicio:"2023-04-20", status:"Atualização única", tags:["Imobilizada"] },
];

// 👇 TIPAGEM EXPLÍCITA AQUI
export const historySeed: HistoryItemDTO[] = [
  { id: "h1", date: "2025-08-10", title: "Atualização de alocação — CDB Banco C6", description: "Valor ajustado para R$ 1.000.000", kind: "alocacao", allocationId: "a2" },
  { id: "h2", date: "2025-06-10", title: "Atualização de alocação — CDB Banco Itaú", description: "Valor ajustado para R$ 1.000.000", kind: "alocacao", allocationId: "a1" },
  { id: "h3", date: "2025-05-04", title: "Simulação — Versão 2 criada", description: "Plano original v2", kind: "simulacao" },
  { id: "h4", date: "2024-03-01", title: "Seguro contratado — Vida", description: "Prêmio mensal R$ 120", kind: "seguro" },
];

export const simulationsSeed: SimulationDTO[] = [
  { id: "v1", data: "2025-02-01", patrimonioFinal: 4132500, idadeAposentadoria: 68, rotulo: "Versão 1" },
  { id: "v2", data: "2025-05-04", patrimonioFinal: 3587420, idadeAposentadoria: 68, rotulo: "Versão 2" },
];

export const usersSeed: UserDTO[] = [
  { id: "u1", name: "Maria Lima" },
  { id: "u2", name: "João Santos" },
  { id: "u3", name: "Alex Silva" },
];
