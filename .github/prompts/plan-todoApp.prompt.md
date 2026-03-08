# Plan: Next.js Todo App with shadcn/ui

Build a full-featured todo app using **Next.js 14 (App Router) + TypeScript + Tailwind + shadcn/ui + SQLite (better-sqlite3)**. Features: CRUD, priorities, categories, search/filter, drag-and-drop, light/dark mode. No auth.

---

## Phase 1 — Project Scaffolding & Design System Setup

1. **Initialize Next.js** with TS + Tailwind + App Router + `src/` dir
2. **Install & init shadcn/ui** — sets up CSS variables, `cn()` helper, theming foundation
3. **Add shadcn components**: Button, Input, Card, Badge, Dialog, DropdownMenu, Select, Checkbox, Label, Separator, Sheet, Toggle, Command
4. **Light/dark mode** via `next-themes` — `ThemeProvider` wrapper with `attribute="class"`, theme toggle (sun/moon) in header

## Phase 2 — Database Layer

5. **Install `better-sqlite3`** + types
6. **Create `src/lib/db.ts`** — singleton connection, WAL mode, auto-create tables:
   - `todos` — id, title, description, completed, priority (`low`/`medium`/`high`), position, timestamps
   - `categories` — id, name, color
   - `todo_categories` — many-to-many junction table
7. **Seed default categories**: "Work" (blue), "Personal" (green), "Urgent" (red)

## Phase 3 — REST API (Route Handlers)

8. **`/api/todos`** — GET (list with `?search=&priority=&category=&completed=` filtering, ordered by position) + POST (create)
9. **`/api/todos/[id]`** — GET + PUT (partial update) + DELETE
10. **`/api/todos/reorder`** — PATCH, accepts `{ todoId, newPosition }`, transactional position shift
11. **`/api/categories`** — GET + POST
12. **`/api/todos/[id]/categories`** — PUT to set category associations

## Phase 4 — UI Components

13. **App layout** — ThemeProvider, header with title + theme toggle, responsive container
14. **TodoList** — fetches from API, uses `@dnd-kit/core` + `@dnd-kit/sortable` for drag-and-drop reorder, optimistic updates
15. **TodoItem** — shadcn Card with checkbox, title, priority Badge (color-coded), category Badges, edit/delete actions
16. **TodoForm** — shadcn Dialog with inputs for title, description, priority select, category multi-select (create + edit modes)
17. **FilterBar** — debounced search input, priority/category/completed filter selects
18. **CategoryManager** — Sheet/Dialog to list, create, manage categories
19. **Main page** — composes all components, manages filter state + data fetching

## Phase 5 — Polish

20. Skeleton loading states + empty state messaging
21. Toast notifications on create/update/delete (shadcn Sonner)
22. Responsive mobile-first layout
23. Keyboard shortcuts (`Ctrl+N` new todo, `Escape` close dialogs)

---

## Dependencies

`next`, `react`, `typescript`, `tailwindcss`, `shadcn/ui` (CLI), `better-sqlite3`, `next-themes`, `@dnd-kit/core` + `@dnd-kit/sortable` + `@dnd-kit/utilities`, `lucide-react`

## Relevant Files

- `src/lib/db.ts` — SQLite init, tables, connection singleton
- `src/app/layout.tsx` — Root layout + ThemeProvider
- `src/app/page.tsx` — Main page composition
- `src/app/api/todos/route.ts` — List + create
- `src/app/api/todos/[id]/route.ts` — Read + update + delete
- `src/app/api/todos/reorder/route.ts` — Reorder
- `src/app/api/categories/route.ts` — Category CRUD
- `src/app/api/todos/[id]/categories/route.ts` — Category assignments
- `src/components/todo-list.tsx`, `todo-item.tsx`, `todo-form.tsx`, `filter-bar.tsx`, `category-manager.tsx`, `theme-toggle.tsx`
- `src/providers/theme-provider.tsx` — next-themes wrapper

## Verification

1. `npm run build` succeeds
2. Theme toggle switches light ↔ dark ↔ system
3. CRUD todos — create, edit, delete, toggle complete all persist in SQLite
4. Drag-and-drop reorder persists after refresh
5. Category assignment shows correct badges
6. Search + filter by priority/category/status returns correct results
7. Mobile viewport (375px) — usable layout, no overflow

## Decisions

- **shadcn/ui** — accessible, CSS-variable theming, Tailwind-native
- **next-themes** — standard dark mode approach for shadcn
- **@dnd-kit** over deprecated react-beautiful-dnd
- **Raw SQL** — explicit control, no ORM overhead
- **Position column** for ordering — transactional reindex on drag-and-drop
