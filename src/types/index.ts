export type NavigationItem =
  | "Home"
  | "Search"
  | "Collections"
  | "Favorites"
  | "Whiteboards"
  | "Settings"
  | "Trash";

export type DocumentType = "document" | "markdown";

export interface DocumentItem {
  id: number;
  title: string;
  description: string;
  lastEdited: string;
  type: DocumentType;
  collection: string;
  favorite: boolean;
}

export interface WhiteboardItem {
  id: number;
  title: string;
  nodes: number;
  connectors: number;
  lastEdited: string;
  collection?: string;
}
