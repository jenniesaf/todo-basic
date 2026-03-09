# Todo App

A full-featured todo application built with Next.js, TypeScript, and SQLite.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss)
![SQLite](https://img.shields.io/badge/SQLite-3-003B57?logo=sqlite)
![License](https://img.shields.io/badge/License-MIT-green)

## Features

- **CRUD Operations**  Create, read, update, and delete todos
- **Priority Levels**  Low, medium, and high with color-coded badges
- **Categories**  Tag todos with custom color-coded categories
- **Drag & Drop**  Reorder todos with drag-and-drop (powered by dnd-kit)
- **Search & Filter**  Filter by text, priority, category, or completion status
- **Light/Dark Mode**  System-aware theme with manual toggle
- **Keyboard Shortcuts**  `Ctrl+N` to create a new todo
- **Persistent Storage**  SQLite database with WAL mode for performance
- **Responsive Design**  Mobile-first layout that works on all screen sizes

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | [Next.js 16](https://nextjs.org/) (App Router) |
| Language | [TypeScript](https://typescriptlang.org/) |
| Styling | [Tailwind CSS v4](https://tailwindcss.com/) |
| Components | [shadcn/ui v4](https://ui.shadcn.com/) (Base UI primitives) |
| Database | [SQLite](https://sqlite.org/) via [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) |
| Drag & Drop | [@dnd-kit](https://dndkit.com/) |
| Theming | [next-themes](https://github.com/pacocoursey/next-themes) |
| Icons | [Lucide React](https://lucide.dev/) |
| Notifications | [Sonner](https://sonner.emilkowal.dev/) |

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 20 or later
- npm

### Installation

```bash
git clone https://github.com/jenniesaf/todo-basic.git
cd todo-basic
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm start
```

## Project Structure

```
src/
+-- app/
|   +-- api/
|   |   +-- categories/       # GET, POST categories
|   |   +-- todos/
|   |       +-- [id]/
|   |       |   +-- categories/  # PUT category assignments
|   |       |   +-- route.ts     # GET, PUT, DELETE single todo
|   |       +-- reorder/         # PATCH reorder todos
|   |       +-- route.ts         # GET (list + filter), POST
|   +-- globals.css
|   +-- layout.tsx             # Root layout with ThemeProvider
|   +-- page.tsx
+-- components/
|   +-- ui/                    # shadcn/ui components
|   +-- category-manager.tsx   # Category CRUD panel
|   +-- filter-bar.tsx         # Search & filter controls
|   +-- home-page.tsx          # Main page orchestrator
|   +-- theme-toggle.tsx       # Light/dark/system toggle
|   +-- todo-form.tsx          # Create/edit dialog
|   +-- todo-item.tsx          # Individual todo card
|   +-- todo-list.tsx          # Sortable todo list
+-- lib/
|   +-- db.ts                  # SQLite connection & schema
|   +-- types.ts               # TypeScript interfaces
|   +-- utils.ts               # Tailwind merge helper
+-- providers/
    +-- theme-provider.tsx     # next-themes wrapper
```

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/todos` | List todos (supports `?search=`, `?priority=`, `?category=`, `?completed=`) |
| `POST` | `/api/todos` | Create a todo |
| `GET` | `/api/todos/:id` | Get a single todo |
| `PUT` | `/api/todos/:id` | Update a todo |
| `DELETE` | `/api/todos/:id` | Delete a todo |
| `PATCH` | `/api/todos/reorder` | Reorder todos |
| `GET` | `/api/categories` | List categories |
| `POST` | `/api/categories` | Create a category |
| `PUT` | `/api/todos/:id/categories` | Set categories for a todo |

## Database

The app uses SQLite stored at `data/todos.db` (auto-created on first run). Three tables:

- **todos**  id, title, description, completed, priority, position, timestamps
- **categories**  id, name, color
- **todo_categories**  many-to-many junction table

WAL mode is enabled for better concurrent read performance.

## License

[MIT](LICENSE)
