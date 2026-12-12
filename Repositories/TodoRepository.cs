using Microsoft.EntityFrameworkCore;
using TodoApp.Data;
using TodoApp.Models;

namespace TodoApp.Repositories
{
    public class TodoRepository : ITodoRepository
    {
        private readonly AppDbContext _context;

        public TodoRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<TodoItem>> GetAllAsync()
        {
            return await _context.TodoItems
                .OrderBy(t => t.IsCompleted)
                .ThenByDescending(t => t.Priority)
                .ThenBy(t => t.DueDate)
                .ThenByDescending(t => t.CreatedAt)
                .ToListAsync();
        }

        public async Task<TodoItem?> GetByIdAsync(int id)
        {
            return await _context.TodoItems.FindAsync(id);
        }

        public async Task<TodoItem> AddAsync(TodoItem item)
        {
            item.CreatedAt = DateTime.UtcNow;
            _context.TodoItems.Add(item);
            await _context.SaveChangesAsync();
            return item;
        }

        public async Task<bool> UpdateAsync(TodoItem item)
        {
            var existing = await _context.TodoItems.FindAsync(item.Id);
            if (existing == null) return false;

            existing.Title = item.Title;
            existing.Description = item.Description;
            existing.Priority = item.Priority;
            existing.DueDate = item.DueDate;
            existing.IsCompleted = item.IsCompleted;
            existing.CompletedAt = item.IsCompleted ? (existing.CompletedAt ?? DateTime.UtcNow) : null;

            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var existing = await _context.TodoItems.FindAsync(id);
            if (existing == null) return false;

            _context.TodoItems.Remove(existing);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> ToggleCompleteAsync(int id)
        {
            var existing = await _context.TodoItems.FindAsync(id);
            if (existing == null) return false;

            existing.IsCompleted = !existing.IsCompleted;
            existing.CompletedAt = existing.IsCompleted ? DateTime.UtcNow : null;

            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<int> DeleteCompletedAsync()
        {
            var completed = await _context.TodoItems.Where(t => t.IsCompleted).ToListAsync();
            _context.TodoItems.RemoveRange(completed);
            await _context.SaveChangesAsync();
            return completed.Count;
        }
    }
}
