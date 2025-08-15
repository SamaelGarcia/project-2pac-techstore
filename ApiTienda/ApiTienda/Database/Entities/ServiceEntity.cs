using ApiTienda.Database.Entities.Common;
using System.ComponentModel.DataAnnotations;

namespace ApiTienda.Database.Entities
{
    public class ServiceEntity : EntidadBase
    {
        [Required]
        [StringLength(100)]
        public string Name { get; set; } = string.Empty;

        [StringLength(500)]
        public string? Description { get; set; }

        [Required]
        public decimal Price { get; set; }

        // Clave foránea para Categoría
        public int CategoryId { get; set; }
        public CategoryEntity Category { get; set; } = null!;

        // Clave foránea para Técnico (UserEntity)
        public string TechnicianId { get; set; } = string.Empty;
        public UserEntity Technician { get; set; } = null!;
    }
} 