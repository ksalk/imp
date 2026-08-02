import type { TodoItem, TodoList } from "./types";
import { ImpDb } from "./db/db";

export class AppState {
    items: TodoItem[] = [];
    lists: TodoList[] = [];
    activeListId: string | null = null;
    #db: ImpDb;

    constructor() {
        this.#db = new ImpDb();
    }

    loadTodoLists(): void {
        this.lists = this.#db.getAllLists();
    }

    loadTodoItems(): void {
        if (this.activeListId) {
            this.items = this.#db.getItemsByListId(this.activeListId);
        } else {
            this.items = [];
        }
    }
}