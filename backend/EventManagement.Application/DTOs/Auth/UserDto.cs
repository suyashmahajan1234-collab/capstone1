namespace EventManagement.Application.DTOs.Auth;

public class UserDto
{
    public string Id { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? PhoneNumber { get; set; }
    public string Role { get; set; } = string.Empty;
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class AssignRoleDto
{
    public string Role { get; set; } = string.Empty;
}

public class ToggleUserStatusDto
{
    public bool IsActive { get; set; }
}
