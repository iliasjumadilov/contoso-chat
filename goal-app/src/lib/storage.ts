import fs from "fs";
import path from "path";
import { AppDB } from "@/types";

const DB_PATH = path.join(process.cwd(), "data", "db.json");

export function readDB(): AppDB {
  try {
    const raw = fs.readFileSync(DB_PATH, "utf-8");
    return JSON.parse(raw) as AppDB;
  } catch {
    return { goals: [], tasks: [], events: [], links: [], messages: [] };
  }
}

export function writeDB(db: AppDB): void {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
}
