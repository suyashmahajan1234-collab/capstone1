using EventManagement.Application.DTOs.Common;
using EventManagement.Application.DTOs.Events;

namespace EventManagement.Application.Interfaces;

public interface IEventService
{
    Task<PagedResultDto<EventListDto>> GetEventsAsync(EventFilterDto filter);
    Task<EventDetailDto> GetEventByIdAsync(int id);
    Task<EventDetailDto> CreateEventAsync(CreateEventDto request, string organiserId);
    Task<EventDetailDto> UpdateEventAsync(int id, UpdateEventDto request, string currentUserId, bool isSuperAdmin);
    Task<bool> DeleteEventAsync(int id, string currentUserId, bool isSuperAdmin);
    Task<EventDetailDto> PublishEventAsync(int id, string currentUserId, bool isSuperAdmin);
    Task<EventDetailDto> UnpublishEventAsync(int id, string currentUserId, bool isSuperAdmin);
    Task<EventDetailDto> CancelEventAsync(int id, string currentUserId, bool isSuperAdmin, string? cancellationReason);
    Task<IEnumerable<EventListDto>> GetOrganiserEventsAsync(string organiserId);
}
