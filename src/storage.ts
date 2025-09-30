import fs from "node:fs/promises";
import path from "node:path";


// Base configurável por env; cai em ./data por padrão (a partir do cwd)
const baseDir = process.env.STORAGE_DIR ?? path.join(process.cwd(), "data");

const fileAlloc   = path.join(baseDir, "allocations.json");
const fileHistory = path.join(baseDir, "history.json");
const fileSimul   = path.join(baseDir, "simulations.json");

export async function ensureDataDir() {
  await fs.mkdir(baseDir, { recursive: true });
}

export async function loadAllocations() {
  try {
    const raw = await fs.readFile(fileAlloc, "utf-8");
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
export async function saveAllocations(items: unknown) {
  await fs.writeFile(fileAlloc, JSON.stringify(items, null, 2));
}

export async function loadHistory() {
  try {
    const raw = await fs.readFile(fileHistory, "utf-8");
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
export async function saveHistory(items: unknown) {
  await fs.writeFile(fileHistory, JSON.stringify(items, null, 2));
}

export async function loadSimulations() {
  try {
    const raw = await fs.readFile(fileSimul, "utf-8");
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
export async function saveSimulations(items: unknown) {
  await fs.writeFile(fileSimul, JSON.stringify(items, null, 2));
}
