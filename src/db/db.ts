import { Database, type SQLQueryBindings } from "bun:sqlite";
import type { TodoItem, TodoList } from "../types";

const MIGRATION_SQL = `
CREATE TABLE IF NOT EXISTS lists (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'custom',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS items (
  id TEXT PRIMARY KEY,
  list_id TEXT NOT NULL,
  text TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'todo',
  size TEXT,
  duration TEXT,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT,
  FOREIGN KEY (list_id) REFERENCES lists(id) ON DELETE CASCADE
);
`;

export class ImpDb {
  #db: Database;

  constructor(path = ":memory:") {
    this.#db = new Database(path);
    this.#db.exec("PRAGMA journal_mode = WAL");
    this.#db.exec("PRAGMA foreign_keys = ON");
    this.#db.exec(MIGRATION_SQL);
  }

  getAllLists(): TodoList[] {
    const rows = this.#db.query("SELECT id, name, type, created_at FROM lists ORDER BY created_at DESC").all() as RawList[];
    return rows.map(rowToList);
  }

  getItemsByListId(listId: string): TodoItem[] {
    const rows = this.#db.query("SELECT id, list_id, text, status, size, duration, notes, created_at, updated_at FROM items WHERE list_id = ?").all(listId) as RawItem[];
    return rows.map(rowToItem);
  }

  insertList(list: TodoList): void {
    this.#db.run(
      "INSERT INTO lists (id, name, type, created_at) VALUES (?, ?, ?, ?)",
      [list.id, list.name, list.type, list.createdAt] as SQLQueryBindings[]
    );
  }

  insertItem(item: TodoItem): void {
    this.#db.run(
      "INSERT INTO items (id, list_id, text, status, size, duration, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [item.id, item.listId, item.text, item.status, item.size, item.duration, item.notes, item.createdAt, item.updatedAt] as SQLQueryBindings[]
    );
  }
}

type RawList = { id: string; name: string; type: string; created_at: string };
type RawItem = { id: string; list_id: string; text: string; status: string; size: string | null; duration: string | null; notes: string | null; created_at: string; updated_at: string | null };

function rowToList(row: RawList): TodoList {
  return {
    id: row.id,
    name: row.name,
    type: row.type as TodoList["type"],
    createdAt: row.created_at,
  };
}

function rowToItem(row: RawItem): TodoItem {
  return {
    id: row.id,
    listId: row.list_id,
    text: row.text,
    status: row.status as TodoItem["status"],
    size: row.size as TodoItem["size"],
    duration: row.duration,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
