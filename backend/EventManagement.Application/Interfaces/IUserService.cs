using EventManagement.Application.DTOs.Auth;

namespace EventManagement.Application.Interfaces;

public interface IUserService
{
    Task<IEnumerable<UserDto>> GetAllUsersAsync();
    Task<UserDto> GetUserByIdAsync(string userId);
    Task<bool> AssignRoleAsync(string userId, string newRole);
    Task<bool> ToggleUserStatusAsync(string userId, bool isActive);
}
