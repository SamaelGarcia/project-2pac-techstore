using ApiTienda.Dtos.Common;
using ApiTienda.Dtos.Services;

namespace ApiTienda.Services.Interfaces
{
    public interface IServiceService
    {
        Task<ResponseDto<List<ServiceDto>>> GetListAsync(string searchTerm = "", int page = 1, int pageSize = 0);
        Task<ResponseDto<ServiceDto>> GetOneByIdAsync(int id);
        Task<ResponseDto<object>> CreateAsync(ServiceCreateDto dto);
        Task<ResponseDto<object>> EditAsync(ServiceEditDto dto, int id);
        Task<ResponseDto<object>> DeleteAsync(int id);
    }
} 