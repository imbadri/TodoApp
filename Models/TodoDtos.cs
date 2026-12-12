using System.ComponentModel.DataAnnotations;

namespace TodoApp.Models
{
    public class TodoCreateDto
    {
        [Required, StringLength(200)]
        public string Title { get; set; } = string.Empty;

        [StringLength(1000)]
        public string? Description { get; set; }

        public Priority Priority { get; set; } = Priority.Medium;

        public DateTime? DueDate { get; set; }
    }

    public class TodoUpdateDto
    {
        public int Id { get; set; }

        [Required, StringLength(200)]
        public string Title { get; set; } = string.Empty;

        [StringLength(1000)]
        public string? Description { get; set; }

        public Priority Priority { get; set; }

        public DateTime? DueDate { get; set; }

        public bool IsCompleted { get; set; }
    }
}
