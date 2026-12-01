using System.Security.Claims;
using EventManagement.Application.DTOs.Dashboard;
using EventManagement.Application.Interfaces;
using EventManagement.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EventManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = $"{ApplicationDbContextSeed.RoleSuperAdmin},{ApplicationDbContextSeed.RoleEventOrganiser}")]
public class ReportsController : ControllerBase
{
    private readonly IReportService _reportService;

    public ReportsController(IReportService reportService)
    {
        _reportService = reportService;
    }

    /// <summary>
    /// SuperAdmin: Retrieve system-wide event performance, attendance, and capacity reports
    /// </summary>
    [HttpGet("system")]
    [Authorize(Roles = ApplicationDbContextSeed.RoleSuperAdmin)]
    [ProducesResponseType(typeof(IEnumerable<EventReportDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> GetSystemReports()
    {
        var reports = await _reportService.GetSystemReportsAsync();
        return Ok(reports);
    }

    /// <summary>
    /// EventOrganiser: Retrieve performance reports for events created by the caller
    /// </summary>
    [HttpGet("organiser")]
    [ProducesResponseType(typeof(IEnumerable<EventReportDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetOrganiserReports()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var reports = await _reportService.GetOrganiserReportsAsync(userId);
        return Ok(reports);
    }

    /// <summary>
    /// Retrieve detailed performance report for a single event
    /// </summary>
    [HttpGet("event/{eventId}")]
    [ProducesResponseType(typeof(EventReportDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetEventReport(int eventId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var isSuperAdmin = User.IsInRole(ApplicationDbContextSeed.RoleSuperAdmin);

        var report = await _reportService.GetEventDetailedReportAsync(eventId, userId, isSuperAdmin);
        return Ok(report);
    }
}
