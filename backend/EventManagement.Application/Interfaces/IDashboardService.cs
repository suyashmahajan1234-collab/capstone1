using EventManagement.Application.DTOs.Dashboard;

namespace EventManagement.Application.Interfaces;

public interface IDashboardService
{
    Task<AdminDashboardDto> GetAdminDashboardAsync();
    Task<OrganiserDashboardDto> GetOrganiserDashboardAsync(string organiserId);
    Task<ParticipantDashboardDto> GetParticipantDashboardAsync(string participantId);
}
