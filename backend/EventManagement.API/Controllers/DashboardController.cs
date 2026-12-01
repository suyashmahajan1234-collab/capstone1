using System.Security.Claims;
using EventManagement.Application.DTOs.Dashboard;
using EventManagement.Application.Interfaces;
using EventManagement.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EventManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class DashboardController : ControllerBase
{
    private readonly IDashboardService _dashboardService;

    public DashboardController(IDashboardService dashboardService)
    {
        _dashboardService = dashboardService;
    }

    /// <summary>
    /// SuperAdmin: Complete organization metrics, capacity utilization, and user breakdown
    /// </summary>
    [HttpGet("admin")]
    [Authorize(Roles = ApplicationDbContextSeed.RoleSuperAdmin)]
    [ProducesResponseType(typeof(AdminDashboardDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> GetAdminDashboard()
    {
        var result = await _dashboardService.GetAdminDashboardAsync();
        return Ok(result);
    }

    /// <summary>
    /// EventOrganiser: Metrics for events managed by the organiser
    /// </summary>
    [HttpGet("organiser")]
    [Authorize(Roles = $"{ApplicationDbContextSeed.RoleEventOrganiser},{ApplicationDbContextSeed.RoleSuperAdmin}")]
    [ProducesResponseType(typeof(OrganiserDashboardDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> GetOrganiserDashboard()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var result = await _dashboardService.GetOrganiserDashboardAsync(userId);
        return Ok(result);
    }

    /// <summary>
    /// Participant: Upcoming registrations, waitlist status, and recent activity
    /// </summary>
    [HttpGet("participant")]
    [ProducesResponseType(typeof(ParticipantDashboardDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetParticipantDashboard()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var result = await _dashboardService.GetParticipantDashboardAsync(userId);
        return Ok(result);
    }
}
