using EventManagement.Domain.Enums;

namespace EventManagement.Application.DTOs.Notifications;

public class NotificationDto
{
    public int Id { get; set; }
    public string UserId { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public NotificationType Type { get; set; }
    public bool IsRead { get; set; }
    public DateTime CreatedAt { get; set; }
    public int? EventId { get; set; }
    public string? EventTitle { get; set; }
}
