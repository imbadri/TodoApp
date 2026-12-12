# TaskFlow — ASP.NET Core To-Do List App

A polished to-do list application built with **ASP.NET Core MVC**, the **Repository Pattern**,
**Entity Framework Core (SQL Server)**, and a **Bootstrap 5 + Font Awesome** front end driven by
vanilla JS (fetch/AJAX) — no page reloads.

## Features

- Create, edit, complete/uncomplete, and delete tasks
- Priority levels (Low / Medium / High) with color-coded badges
- Due dates with overdue highlighting
- Live search and filter (All / Active / Completed)
- Stats dashboard + progress bar
- "Clear completed" bulk action
- Toast notifications, modal form, responsive mobile FAB button
- Clean separation via the Repository Pattern (`ITodoRepository` / `TodoRepository`)

## Project structure

```
TodoApp/
├── Controllers/
│   ├── HomeController.cs          # Serves the single-page UI
│   └── Api/TodosController.cs     # REST JSON API consumed by the front end
├── Data/
│   └── AppDbContext.cs            # EF Core DbContext
├── Models/
│   ├── TodoItem.cs                # Entity + Priority enum
│   └── TodoDtos.cs                # Create/Update request DTOs
├── Repositories/
│   ├── ITodoRepository.cs         # Repository contract
│   └── TodoRepository.cs          # EF Core implementation
├── Views/
│   ├── Shared/_Layout.cshtml      # Bootstrap 5 + Font Awesome CDN layout
│   └── Home/Index.cshtml          # Main UI markup
├── wwwroot/
│   ├── css/site.css               # Custom styling on top of Bootstrap
│   └── js/site.js                 # AJAX CRUD logic
├── Program.cs                     # DI wiring, EF Core, routing
└── appsettings.json
```

## Architecture notes (Repository Pattern)

- `ITodoRepository` defines the data-access contract (`GetAllAsync`, `AddAsync`, `UpdateAsync`,
  `DeleteAsync`, `ToggleCompleteAsync`, `DeleteCompletedAsync`).
- `TodoRepository` implements it using `AppDbContext` (EF Core / SQLite).
- `TodosController` (the API layer) depends only on `ITodoRepository`, not EF Core directly —
  registered in `Program.cs` via `builder.Services.AddScoped<ITodoRepository, TodoRepository>();`.
- This makes it trivial to swap SQLite for another store (SQL Server, in-memory, etc.) or to
  unit test the controller with a mocked repository.

## Prerequisites

- [.NET 8 SDK](https://dotnet.microsoft.com/download)
- SQL Server (e.g. **SQL Server Express**, LocalDB, or full SQL Server) reachable at the
  instance named in `appsettings.json`

## Database connection

`appsettings.json` is set up for a local named instance using Windows (integrated) auth:

```json
"ConnectionStrings": {
  "DefaultConnection": "Server=DESKTOP-CCDCFO1\\SQLEXPRESS;Database=ToDoDb;Trusted_Connection=True;TrustServerCertificate=True;"
}
```

- `Server=DESKTOP-CCDCFO1\SQLEXPRESS` — your machine name + SQL Server Express instance name.
  Check yours in SSMS, or run `sqllocaldb i` / look in SQL Server Configuration Manager.
  If you're using the default LocalDB instance instead, use
  `Server=(localdb)\mssqllocaldb;...` instead.
- `Trusted_Connection=True` — uses Windows authentication (no username/password). Swap for
  `User Id=...;Password=...;` if you use SQL authentication instead.
- `TrustServerCertificate=True` — avoids SSL certificate validation errors on local dev
  instances that don't have a trusted cert.
- The `ToDoDb` database itself does **not** need to exist beforehand — EF Core creates it.

## Running it

```bash
cd TodoApp
dotnet restore
dotnet run
```

Then open the URL shown in the console (e.g. `http://localhost:5085`). The database and
`TodoItems` table are created automatically on first run via `db.Database.EnsureCreated()` in
`Program.cs` — no manual migration step needed, as long as SQL Server is running and reachable.

### Optional: use EF Core Migrations instead of EnsureCreated

If you'd rather use versioned migrations (recommended once you start changing the schema):

```bash
dotnet tool install --global dotnet-ef   # if not already installed
dotnet ef migrations add InitialCreate
dotnet ef database update
```

Then replace `db.Database.EnsureCreated();` in `Program.cs` with `db.Database.Migrate();`.

## API endpoints

| Method | Route                     | Description                |
|--------|----------------------------|-----------------------------|
| GET    | `/api/todos`               | Get all tasks               |
| GET    | `/api/todos/{id}`          | Get a single task           |
| POST   | `/api/todos`                | Create a task                |
| PUT    | `/api/todos/{id}`          | Update a task                |
| PATCH  | `/api/todos/{id}/toggle`   | Toggle completed state       |
| DELETE | `/api/todos/{id}`          | Delete a task                |
| DELETE | `/api/todos/completed`     | Delete all completed tasks   |

## Customizing

- Colors/theme: edit CSS variables at the top of `wwwroot/css/site.css`.
- Swap database: change the `UseSqlite` call in `Program.cs` to `UseSqlServer`, `UseNpgsql`, etc.
  and update the connection string in `appsettings.json`.
