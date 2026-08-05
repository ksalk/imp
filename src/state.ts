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

    seed(): void {
        this.#db.seed();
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

    ensureDailyList(): TodoList {
        const daily = this.lists.find((list) => list.type === "daily");
        if (daily) {
            this.activeListId = daily.id;
            return daily;
        }

        const today = new Date().toISOString();
        const newList: TodoList = {
            id: crypto.randomUUID(),
            name: today.slice(0, 10),
            type: "daily",
            createdAt: today,
        };
        this.#db.insertList(newList);
        this.lists.push(newList);
        this.activeListId = newList.id;
        return newList;
    }

    addItem(text: string): TodoItem {
        const list = this.ensureDailyList();
        const item: TodoItem = {
            id: crypto.randomUUID(),
            listId: list.id,
            text,
            status: "todo",
            size: null,
            duration: null,
            notes: null,
            createdAt: new Date().toISOString(),
            updatedAt: null,
        };
        this.#db.insertItem(item);
        this.items.push(item);
        return item;
    }
}