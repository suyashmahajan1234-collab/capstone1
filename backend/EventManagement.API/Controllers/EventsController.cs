using System.Security.Claims;
using EventManagement.Application.DTOs.Common;
using EventManagement.Application.DTOs.Events;
using EventManagement.Application.Interfaces;
using EventManagement.Domain.Enums;
using EventManagement.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EventManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class EventsController : ControllerBase
{
    private readonly IEventService _eventService;

    public EventsController(IEventService eventService)
    {
        _eventService = eventService;
    }

    /// <summary>
    /// Retrieve paginated, searchable, and filterable list of events
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(PagedResultDto<EventListDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetEvents([FromQuery] EventFilterDto filter)
    {
        // If unauthenticated or a participant, only show published events unless explicitly specified by organiser
        if (!User.Identity?.IsAuthenticated ?? true)
        {
            filter.Status = EventStatus.Published;
        }
        else if (!User.IsInRole(ApplicationDbContextSeed.RoleSuperAdmin) &&
                 !User.IsInRole(ApplicationDbContextSeed.RoleEventOrganiser))
        {
            filter.Status = EventStatus.Published;
        }

        var result = await _eventService.GetEventsAsync(filter);
        return Ok(result);
    }

    /// <summary>
    /// Retrieve single event details by ID
    /// </summary>
    [HttpGet("{id}")]
    [ProducesResponseType(typeof(EventDetailDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetById(int id)
    {
        var result = await _eventService.GetEventByIdAsync(id);
        return Ok(result);
    }

    /// <summary>
    /// Retrieve all events created by the authenticated organiser
    /// </summary>
    [HttpGet("my-events")]
    [Authorize(Roles = $"{ApplicationDbContextSeed.RoleEventOrganiser},{ApplicationDbContextSeed.RoleSuperAdmin}")]
    [ProducesResponseType(typeof(IEnumerable<EventListDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetMyEvents()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var events = await _eventService.GetOrganiserEventsAsync(userId);
        return Ok(events);
    }

    /// <summary>
    /// Create a new event (saved as Draft)
    /// </summary>
    [HttpPost]
    [Authorize(Roles = $"{ApplicationDbContextSeed.RoleEventOrganiser},{ApplicationDbContextSeed.RoleSuperAdmin}")]
    [ProducesResponseType(typeof(EventDetailDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Create([FromBody] CreateEventDto request)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var created = await _eventService.CreateEventAsync(request, userId);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    /// <summary>
    /// Update an existing event
    /// </summary>
    [HttpPut("{id}")]
    [Authorize(Roles = $"{ApplicationDbContextSeed.RoleEventOrganiser},{ApplicationDbContextSeed.RoleSuperAdmin}")]
    [ProducesResponseType(typeof(EventDetailDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateEventDto request)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var isSuperAdmin = User.IsInRole(ApplicationDbContextSeed.RoleSuperAdmin);

        var updated = await _eventService.UpdateEventAsync(id, request, userId, isSuperAdmin);
        return Ok(updated);
    }

    /// <summary>
    /// Delete an event (only if no active bookings exist)
    /// </summary>
    [HttpDelete("{id}")]
    [Authorize(Roles = $"{ApplicationDbContextSeed.RoleEventOrganiser},{ApplicationDbContextSeed.RoleSuperAdmin}")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(int id)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var isSuperAdmin = User.IsInRole(ApplicationDbContextSeed.RoleSuperAdmin);

        await _eventService.DeleteEventAsync(id, userId, isSuperAdmin);
        return Ok(new { message = "Event deleted successfully." });
    }

    /// <summary>
    /// Publish a draft event so participants can view and register
    /// </summary>
    [HttpPost("{id}/publish")]
    [Authorize(Roles = $"{ApplicationDbContextSeed.RoleEventOrganiser},{ApplicationDbContextSeed.RoleSuperAdmin}")]
    [ProducesResponseType(typeof(EventDetailDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Publish(int id)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var isSuperAdmin = User.IsInRole(ApplicationDbContextSeed.RoleSuperAdmin);

        var result = await _eventService.PublishEventAsync(id, userId, isSuperAdmin);
        return Ok(result);
    }

    /// <summary>
    /// Unpublish an event back to draft (allowed only if no confirmed bookings exist)
    /// </summary>
    [HttpPost("{id}/unpublish")]
    [Authorize(Roles = $"{ApplicationDbContextSeed.RoleEventOrganiser},{ApplicationDbContextSeed.RoleSuperAdmin}")]
    [ProducesResponseType(typeof(EventDetailDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Unpublish(int id)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var isSuperAdmin = User.IsInRole(ApplicationDbContextSeed.RoleSuperAdmin);

        var result = await _eventService.UnpublishEventAsync(id, userId, isSuperAdmin);
        return Ok(result);
    }

    /// <summary>
    /// Cancel an event and notify all registered and waitlisted participants
    /// </summary>
    [HttpPost("{id}/cancel")]
    [Authorize(Roles = $"{ApplicationDbContextSeed.RoleEventOrganiser},{ApplicationDbContextSeed.RoleSuperAdmin}")]
    [ProducesResponseType(typeof(EventDetailDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Cancel(int id, [FromBody] CancelEventRequestDto? request)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var isSuperAdmin = User.IsInRole(ApplicationDbContextSeed.RoleSuperAdmin);

        var result = await _eventService.CancelEventAsync(id, userId, isSuperAdmin, request?.Reason);
        return Ok(result);
    }
}

public class CancelEventRequestDto
{
    public string? Reason { get; set; }
}
