using ApiTienda.Database;
using ApiTienda.Database.Entities;
using ApiTienda.Dtos.Services;
using ApiTienda.Dtos.Common;
using ApiTienda.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace ApiTienda.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ServicesController : ControllerBase
    {
        private readonly IServiceService _serviceService;
        private readonly TiendaDbContext _context;

        public ServicesController(IServiceService serviceService, TiendaDbContext context)
        {
            _serviceService = serviceService;
            _context = context;
        }

        /// <summary>
        /// Obtiene los servicios de reparación (público - para clientes)
        /// </summary>
        [HttpGet("repair")]
        [AllowAnonymous]
        public async Task<ActionResult<ResponseDto<List<ServiceDto>>>> GetRepairServices()
        {
            var services = await _context.Services
                .Include(s => s.Category)
                .Include(s => s.Technician)
                .Where(s => s.Category.Type == "Service")
                .Select(s => new ServiceDto
                {
                    Id = s.Id,
                    Name = s.Name,
                    Description = s.Description,
                    Price = s.Price,
                    CategoryId = s.CategoryId,
                    CategoryName = s.Category.Name,
                    TechnicianId = s.TechnicianId,
                    TechnicianName = $"{s.Technician.FirstName} {s.Technician.LastName}"
                })
                .ToListAsync();

            return Ok(new ResponseDto<List<ServiceDto>>
            {
                Status = true,
                StatusCode = 200,
                Message = "Servicios de reparación obtenidos exitosamente",
                Data = services
            });
        }

        /// <summary>
        /// Obtiene mis servicios (para técnicos)
        /// </summary>
        [HttpGet("my-services")]
        [Authorize(Roles = "TECNICO")]
        public async Task<ActionResult<ResponseDto<List<ServiceDto>>>> GetMyServices()
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized(new ResponseDto<List<ServiceDto>>
                {
                    Status = false,
                    StatusCode = 401,
                    Message = "Usuario no autenticado"
                });
            }

            var services = await _context.Services
                .Include(s => s.Category)
                .Include(s => s.Technician)
                .Where(s => s.TechnicianId == userId && s.Category.Type == "Service")
                .Select(s => new ServiceDto
                {
                    Id = s.Id,
                    Name = s.Name,
                    Description = s.Description,
                    Price = s.Price,
                    CategoryId = s.CategoryId,
                    CategoryName = s.Category.Name,
                    TechnicianId = s.TechnicianId,
                    TechnicianName = $"{s.Technician.FirstName} {s.Technician.LastName}"
                })
                .ToListAsync();

            return Ok(new ResponseDto<List<ServiceDto>>
            {
                Status = true,
                StatusCode = 200,
                Message = "Mis servicios obtenidos exitosamente",
                Data = services
            });
        }

        /// <summary>
        /// Obtiene todos los servicios (para administradores, técnicos y clientes autenticados)
        /// </summary>
        [HttpGet]
        [Authorize(Roles = "ADMINISTRADOR,TECNICO,CLIENTE")]
        public async Task<ActionResult<ResponseDto<List<ServiceDto>>>> GetAllServices()
        {
            var services = await _context.Services
                .Include(s => s.Category)
                .Include(s => s.Technician)
                .Where(s => s.Category.Type == "Service")
                .Select(s => new ServiceDto
                {
                    Id = s.Id,
                    Name = s.Name,
                    Description = s.Description,
                    Price = s.Price,
                    CategoryId = s.CategoryId,
                    CategoryName = s.Category.Name,
                    TechnicianId = s.TechnicianId,
                    TechnicianName = $"{s.Technician.FirstName} {s.Technician.LastName}"
                })
                .ToListAsync();

            return Ok(new ResponseDto<List<ServiceDto>>
            {
                Status = true,
                StatusCode = 200,
                Message = "Servicios obtenidos exitosamente",
                Data = services
            });
        }

        /// <summary>
        /// Obtiene un servicio por ID (público)
        /// </summary>
        [HttpGet("{id}")]
        [AllowAnonymous]
        public async Task<ActionResult<ResponseDto<ServiceDto>>> GetService(int id)
        {
            var service = await _context.Services
                .Include(s => s.Category)
                .Include(s => s.Technician)
                .Where(s => s.Id == id && s.Category.Type == "Service")
                .Select(s => new ServiceDto
                {
                    Id = s.Id,
                    Name = s.Name,
                    Description = s.Description,
                    Price = s.Price,
                    CategoryId = s.CategoryId,
                    CategoryName = s.Category.Name,
                    TechnicianId = s.TechnicianId,
                    TechnicianName = $"{s.Technician.FirstName} {s.Technician.LastName}"
                })
                .FirstOrDefaultAsync();

            if (service == null)
            {
                return NotFound(new ResponseDto<ServiceDto>
                {
                    Status = false,
                    StatusCode = 404,
                    Message = "Servicio no encontrado"
                });
            }

            return Ok(new ResponseDto<ServiceDto>
            {
                Status = true,
                StatusCode = 200,
                Message = "Servicio obtenido exitosamente",
                Data = service
            });
        }

        /// <summary>
        /// Crea un nuevo servicio
        /// </summary>
        [HttpPost]
        [Authorize(Roles = "TECNICO,ADMINISTRADOR")]
        public async Task<ActionResult<ResponseDto<ServiceDto>>> CreateService([FromBody] ServiceCreateDto serviceDto)
        {
            var response = await _serviceService.CreateAsync(serviceDto);
            return StatusCode(response.StatusCode, response);
        }

        /// <summary>
        /// Actualiza un servicio existente
        /// </summary>
        [HttpPut("{id}")]
        [Authorize(Roles = "TECNICO,ADMINISTRADOR")]
        public async Task<ActionResult<ResponseDto<ServiceDto>>> UpdateService(int id, [FromBody] ServiceEditDto serviceDto)
        {
            var response = await _serviceService.EditAsync(serviceDto, id);
            return StatusCode(response.StatusCode, response);
        }

        /// <summary>
        /// Elimina un servicio
        /// </summary>
        [HttpDelete("{id}")]
        [Authorize(Roles = "TECNICO,ADMINISTRADOR")]
        public async Task<ActionResult> DeleteService(int id)
        {
            var response = await _serviceService.DeleteAsync(id);
            if (response.StatusCode == 204)
            {
                return NoContent();
            }
            return StatusCode(response.StatusCode, response);
        }
    }
} 