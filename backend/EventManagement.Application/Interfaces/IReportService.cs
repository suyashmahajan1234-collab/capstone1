using EventManagement.Application.DTOs.Dashboard;

namespace EventManagement.Application.Interfaces;

public interface IReportService
{
    Task<IEnumerable<EventReportDto>> GetSystemReportsAsync();
    Task<IEnumerable<EventReportDto>> GetOrganiserReportsAsync(string organiserId);
    Task<EventReportDto> GetEventDetailedReportAsync(int eventId, string currentUserId, bool isSuperAdmin);
}
