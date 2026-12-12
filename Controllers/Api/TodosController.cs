using Microsoft.AspNetCore.Mvc;
using TodoApp.Models;
using TodoApp.Repositories;

namespace TodoApp.Controllers.Api
{
    [ApiController]
    [Route("api/[controller]")]
    public class TodosController : ControllerBase
    {
        private readonly ITodoRepository _repository;

        public TodosController(ITodoRepository repository)
        {
            _repository = repository;
        }

        // GET: api/todos
        [HttpGet]
        public async Task<ActionResult<IEnumerable<TodoItem>>> GetAll()
        {
            var items = await _repository.GetAllAsync();
            return Ok(items);
        }

        // GET: api/todos/5
        [HttpGet("{id:int}")]
        public async Task<ActionResult<TodoItem>> GetById(int id)
        {
            var item = await _repository.GetByIdAsync(id);
            if (item == null) return NotFound();
            return Ok(item);
        }

        // POST: api/todos
        [HttpPost]
        public async Task<ActionResult<TodoItem>> Create([FromBody] TodoCreateDto dto)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            var item = new TodoItem
            {
                Title = dto.Title.Trim(),
                Description = dto.Description?.Trim(),
                Priority = dto.Priority,
                DueDate = dto.DueDate
            };

            var created = await _repository.AddAsync(item);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }

        // PUT: api/todos/5
        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(int id, [FromBody] TodoUpdateDto dto)
        {
            if (id != dto.Id) return BadRequest("Id mismatch");
            if (!ModelState.IsValid) return BadRequest(ModelState);

            var item = new TodoItem
            {
                Id = dto.Id,
                Title = dto.Title.Trim(),
                Description = dto.Description?.Trim(),
                Priority = dto.Priority,
                DueDate = dto.DueDate,
                IsCompleted = dto.IsCompleted
            };

            var success = await _repository.UpdateAsync(item);
            if (!success) return NotFound();
            return NoContent();
        }

        // PATCH: api/todos/5/toggle
        [HttpPatch("{id:int}/toggle")]
        public async Task<IActionResult> Toggle(int id)
        {
            var success = await _repository.ToggleCompleteAsync(id);
            if (!success) return NotFound();
            return NoContent();
        }

        // DELETE: api/todos/5
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var success = await _repository.DeleteAsync(id);
            if (!success) return NotFound();
            return NoContent();
        }

        // DELETE: api/todos/completed
        [HttpDelete("completed")]
        public async Task<IActionResult> DeleteCompleted()
        {
            var count = await _repository.DeleteCompletedAsync();
            return Ok(new { deleted = count });
        }
    }
}
