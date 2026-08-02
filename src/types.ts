export type ItemStatus = "todo" | "inprogress" | "done";
export type ItemSize = "small" | "medium" | "large" | null;
export type ListType = "daily" | "custom";

export interface TodoItem {
    id: string;
    listId: string;
    text: string;
    status: ItemStatus;
    size: ItemSize | null;
    duration: string | null;
    notes: string | null;
    createdAt: string;
    updatedAt: string | null;
}

export interface TodoList {
    id: string;
    name: string;
    type: ListType;
    createdAt: string;
}