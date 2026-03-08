export interface Todo {
  id: number;
  title: string;
  description: string;
  completed: number;
  priority: "low" | "medium" | "high";
  position: number;
  created_at: string;
  updated_at: string;
  categories?: Category[];
}

export interface Category {
  id: number;
  name: string;
  color: string;
}

export interface TodoWithCategories extends Todo {
  categories: Category[];
}
