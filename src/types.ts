export type ItemStatus = "todo" | "inprogress" | "done";
export type ItemSize = "small" | "medium" | "large" | null;
export type ListType = "daily" | "custom";

export interface TodoItem {
    id: string;
    listId: string;
    text: string;
    status: ItemStatus;
    size: ItemSize;
    duration: string | null;
    notes: string | null;
    position: number;
    createdAt: string;
    updatedAt: string;
}

export interface TodoList {
    id: string;
    name: string;
    type: ListType;
    createdAt: string;
}