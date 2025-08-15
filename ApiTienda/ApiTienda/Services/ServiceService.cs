using ApiTienda.Constants;
using ApiTienda.Database;
using ApiTienda.Database.Entities;
using ApiTienda.Dtos.Common;
using ApiTienda.Dtos.Services;
using ApiTienda.Services.Interfaces;
using AutoMapper;
using Microsoft.EntityFrameworkCore;
using HttpStatusCode = ApiTienda.Constants.CodigosDeEstadoHttp;

namespace ApiTienda.Services
{
    public class ServiceService : IServiceService
    {
        private readonly TiendaDbContext _contexto;
        private readonly IMapper _mapper;

        public ServiceService(TiendaDbContext context, IMapper mapper)
        {
            _contexto = context;
            _mapper = mapper;
        }

        public async Task<ResponseDto<List<ServiceDto>>> GetListAsync(string searchTerm = "", int page = 1, int pageSize = 0)
        {
            var consulta = _contexto.Services
                .Include(s => s.Category)
                .Include(s => s.Technician)
                .AsQueryable();

            if (!string.IsNullOrEmpty(searchTerm))
            {
                consulta = consulta.Where(s => s.Name.Contains(searchTerm) || s.Description!.Contains(searchTerm) || s.Category.Name.Contains(searchTerm));
            }

            var servicios = await consulta.ToListAsync();
            var serviciosDto = _mapper.Map<List<ServiceDto>>(servicios);

            return new ResponseDto<List<ServiceDto>>
            {
                Status = true,
                StatusCode = HttpStatusCode.OK,
                Data = serviciosDto
            };
        }

        public async Task<ResponseDto<ServiceDto>> GetOneByIdAsync(int id)
        {
            var servicio = await _contexto.Services
                .Include(s => s.Category)
                .Include(s => s.Technician)
                .FirstOrDefaultAsync(s => s.Id == id);

            if (servicio == null)
            {
                return new ResponseDto<ServiceDto>
                {
                    Status = false,
                    StatusCode = HttpStatusCode.NO_ENCONTRADO,
                    Message = "Servicio no encontrado."
                };
            }

            var servicioDto = _mapper.Map<ServiceDto>(servicio);

            return new ResponseDto<ServiceDto>
            {
                Status = true,
                StatusCode = HttpStatusCode.OK,
                Data = servicioDto
            };
        }

        public async Task<ResponseDto<object>> CreateAsync(ServiceCreateDto dto)
        {
            var categoriaExiste = await _contexto.Categories.AnyAsync(c => c.Id == dto.CategoryId && c.Type == "Service");
            if (!categoriaExiste)
            {
                return new ResponseDto<object>
                {
                    Status = false,
                    StatusCode = HttpStatusCode.SOLICITUD_INCORRECTA,
                    Message = "Categoría de servicio no encontrada."
                };
            }

            var tecnicoExiste = await _contexto.Users.AnyAsync(u => u.Id == dto.TechnicianId);
            if (!tecnicoExiste)
            {
                return new ResponseDto<object>
                {
                    Status = false,
                    StatusCode = HttpStatusCode.SOLICITUD_INCORRECTA,
                    Message = "Técnico no encontrado."
                };
            }

            // Validar que el usuario autenticado sea el mismo que el TechnicianId si no es admin
            // (esto se puede reforzar en el controlador si se requiere)

            var servicio = _mapper.Map<ServiceEntity>(dto);
            await _contexto.Services.AddAsync(servicio);
            await _contexto.SaveChangesAsync();

            return new ResponseDto<object>
            {
                Status = true,
                StatusCode = HttpStatusCode.CREADO,
                Message = "Servicio creado exitosamente."
            };
        }

        public async Task<ResponseDto<object>> EditAsync(ServiceEditDto dto, int id)
        {
            var servicio = await _contexto.Services.FindAsync(id);
            if (servicio == null)
            {
                return new ResponseDto<object>
                {
                    Status = false,
                    StatusCode = HttpStatusCode.NO_ENCONTRADO,
                    Message = "Servicio no encontrado."
                };
            }

            var categoriaExiste = await _contexto.Categories.AnyAsync(c => c.Id == dto.CategoryId);
            if (!categoriaExiste)
            {
                return new ResponseDto<object>
                {
                    Status = false,
                    StatusCode = HttpStatusCode.SOLICITUD_INCORRECTA,
                    Message = "Categoría no encontrada."
                };
            }

            _mapper.Map(dto, servicio);
            _contexto.Services.Update(servicio);
            await _contexto.SaveChangesAsync();

            return new ResponseDto<object>
            {
                Status = true,
                StatusCode = HttpStatusCode.OK,
                Message = "Servicio actualizado exitosamente."
            };
        }

        public async Task<ResponseDto<object>> DeleteAsync(int id)
        {
            var servicio = await _contexto.Services.FindAsync(id);
            if (servicio == null)
            {
                return new ResponseDto<object>
                {
                    Status = false,
                    StatusCode = HttpStatusCode.NO_ENCONTRADO,
                    Message = "Servicio no encontrado."
                };
            }

            _contexto.Services.Remove(servicio);
            await _contexto.SaveChangesAsync();

            return new ResponseDto<object>
            {
                Status = true,
                StatusCode = HttpStatusCode.SIN_CONTENIDO,
                Message = "Servicio eliminado exitosamente."
            };
        }
    }
} 