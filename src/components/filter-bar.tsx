"use client";

import { useState, useEffect, useCallback } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import type { Category } from "@/lib/types";

interface FilterBarProps {
  onFiltersChange: (filters: {
    search: string;
    priority: string;
    category: string;
    completed: string;
  }) => void;
}

export function FilterBar({ onFiltersChange }: FilterBarProps) {
  const [search, setSearch] = useState("");
  const [priority, setPriority] = useState("all");
  const [category, setCategory] = useState("all");
  const [completed, setCompleted] = useState("all");
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then(setCategories);
  }, []);

  const emitFilters = useCallback(
    (overrides: Partial<{ search: string; priority: string; category: string; completed: string }> = {}) => {
      const filters = {
        search: overrides.search ?? search,
        priority: overrides.priority ?? priority,
        category: overrides.category ?? category,
        completed: overrides.completed ?? completed,
      };
      onFiltersChange({
        search: filters.search,
        priority: filters.priority === "all" ? "" : filters.priority,
        category: filters.category === "all" ? "" : filters.category,
        completed:
          filters.completed === "all"
            ? ""
            : filters.completed === "active"
            ? "false"
            : "true",
      });
    },
    [search, priority, category, completed, onFiltersChange]
  );

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => emitFilters(), 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  useEffect(() => {
    emitFilters();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [priority, category, completed]);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <Input
        placeholder="Search todos..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="sm:max-w-[220px]"
      />
      <div className="flex flex-wrap gap-2">
        <Select value={priority} onValueChange={(v) => setPriority(v ?? "all")}>
          <SelectTrigger className="w-[130px]">
            <SelectValue placeholder="Priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All priorities</SelectItem>
            <SelectItem value="high">
              <Badge variant="destructive" className="text-xs">High</Badge>
            </SelectItem>
            <SelectItem value="medium">
              <Badge className="bg-yellow-500 text-xs text-white hover:bg-yellow-600">Medium</Badge>
            </SelectItem>
            <SelectItem value="low">
              <Badge variant="secondary" className="text-xs">Low</Badge>
            </SelectItem>
          </SelectContent>
        </Select>

        <Select value={category} onValueChange={(v) => setCategory(v ?? "all")}>
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat.id} value={String(cat.id)}>
                <span className="flex items-center gap-2">
                  <span
                    className="inline-block h-2 w-2 rounded-full"
                    style={{ backgroundColor: cat.color }}
                  />
                  {cat.name}
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={completed} onValueChange={(v) => setCompleted(v ?? "all")}>
          <SelectTrigger className="w-[130px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
