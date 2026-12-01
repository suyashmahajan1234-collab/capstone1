using EventManagement.Application.DTOs.Events;

namespace EventManagement.Application.Interfaces;

public interface ICategoryService
{
    Task<IEnumerable<CategoryDto>> GetAllCategoriesAsync(bool includeInactive = false);
    Task<CategoryDto> GetCategoryByIdAsync(int id);
    Task<CategoryDto> CreateCategoryAsync(CreateCategoryDto request);
    Task<CategoryDto> UpdateCategoryAsync(int id, UpdateCategoryDto request);
    Task<bool> DeleteCategoryAsync(int id);
}
