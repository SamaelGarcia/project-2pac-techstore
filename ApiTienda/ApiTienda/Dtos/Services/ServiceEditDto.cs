using System.ComponentModel.DataAnnotations;

namespace ApiTienda.Dtos.Services
{
    public class ServiceEditDto
    {
        [Required(ErrorMessage = "El nombre del servicio es requerido.")]
        [StringLength(100, ErrorMessage = "El nombre del servicio no puede exceder los 100 caracteres.")]
        public string Name { get; set; } = string.Empty;

        [StringLength(500, ErrorMessage = "La descripción del servicio no puede exceder los 500 caracteres.")]
        public string? Description { get; set; }

        [Required(ErrorMessage = "El precio del servicio es requerido.")]
        [Range(0.01, double.MaxValue, ErrorMessage = "El precio debe ser mayor que 0.")]
        public decimal Price { get; set; }

        [Required(ErrorMessage = "La categoría del servicio es requerida.")]
        public int CategoryId { get; set; }

        [Required(ErrorMessage = "El técnico del servicio es requerido.")]
        public string TechnicianId { get; set; } = string.Empty;
    }
} 