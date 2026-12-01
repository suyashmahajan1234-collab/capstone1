using EventManagement.Application.Common.Exceptions;
using EventManagement.Application.DTOs.Events;
using EventManagement.Application.Interfaces;
using EventManagement.Domain.Entities;
using EventManagement.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace EventManagement.Infrastructure.Services;

public class CategoryService : ICategoryService
{
    private readonly ApplicationDbContext _context;

    public CategoryService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<CategoryDto>> GetAllCategoriesAsync(bool includeInactive = false)
    {
        var query = _context.EventCategories.AsNoTracking();
        if (!includeInactive)
        {
            query = query.Where(c => c.IsActive);
        }

        return await query
            .OrderBy(c => c.Name)
            .Select(c => new CategoryDto
            {
                Id = c.Id,
                Name = c.Name,
                Description = c.Description,
                IsActive = c.IsActive,
                EventCount = c.Events.Count
            })
            .ToListAsync();
    }

    public async Task<CategoryDto> GetCategoryByIdAsync(int id)
    {
        var category = await _context.EventCategories
            .AsNoTracking()
            .Include(c => c.Events)
            .FirstOrDefaultAsync(c => c.Id == id);

        if (category == null)
        {
            throw new NotFoundException("EventCategory", id);
        }

        return new CategoryDto
        {
            Id = category.Id,
            Name = category.Name,
            Description = category.Description,
            IsActive = category.IsActive,
            EventCount = category.Events.Count
        };
    }

    public async Task<CategoryDto> CreateCategoryAsync(CreateCategoryDto request)
    {
        var name = request.Name.Trim();
        var exists = await _context.EventCategories.AnyAsync(c => c.Name.ToLower() == name.ToLower());
        if (exists)
        {
            throw new BadRequestException($"Category with name '{name}' already exists.");
        }

        var category = new EventCategory
        {
            Name = name,
            Description = request.Description?.Trim() ?? string.Empty,
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        await _context.EventCategories.AddAsync(category);
        await _context.SaveChangesAsync();

        return new CategoryDto
        {
            Id = category.Id,
            Name = category.Name,
            Description = category.Description,
            IsActive = category.IsActive,
            EventCount = 0
        };
    }

    public async Task<CategoryDto> UpdateCategoryAsync(int id, UpdateCategoryDto request)
    {
        var category = await _context.EventCategories.FindAsync(id);
        if (category == null)
        {
            throw new NotFoundException("EventCategory", id);
        }

        var name = request.Name.Trim();
        var duplicate = await _context.EventCategories
            .AnyAsync(c => c.Id != id && c.Name.ToLower() == name.ToLower());
        if (duplicate)
        {
            throw new BadRequestException($"Category with name '{name}' already exists.");
        }

        category.Name = name;
        category.Description = request.Description?.Trim() ?? string.Empty;
        category.IsActive = request.IsActive;
        category.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        var eventCount = await _context.Events.CountAsync(e => e.CategoryId == id);
        return new CategoryDto
        {
            Id = category.Id,
            Name = category.Name,
            Description = category.Description,
            IsActive = category.IsActive,
            EventCount = eventCount
        };
    }

    public async Task<bool> DeleteCategoryAsync(int id)
    {
        var category = await _context.EventCategories
            .Include(c => c.Events)
            .FirstOrDefaultAsync(c => c.Id == id);

        if (category == null)
        {
            throw new NotFoundException("EventCategory", id);
        }

        if (category.Events.Any())
        {
            throw new BadRequestException("Cannot delete category because events are associated with it. Deactivate it instead.");
        }

        _context.EventCategories.Remove(category);
        await _context.SaveChangesAsync();
        return true;
    }
}
