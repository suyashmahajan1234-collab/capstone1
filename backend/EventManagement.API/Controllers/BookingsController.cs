using System.Security.Claims;
using EventManagement.Application.DTOs.Bookings;
using EventManagement.Application.Interfaces;
using EventManagement.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EventManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class BookingsController : ControllerBase
{
    private readonly IBookingService _bookingService;

    public BookingsController(IBookingService bookingService)
    {
        _bookingService = bookingService;
    }

    /// <summary>
    /// Register for an event (confirmed if seats available, otherwise waitlisted)
    /// </summary>
    [HttpPost]
    [ProducesResponseType(typeof(BookingDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> BookEvent([FromBody] CreateBookingDto request)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var booking = await _bookingService.BookEventAsync(request.EventId, userId);
        return CreatedAtAction(nameof(GetMyBookings), new { id = booking.Id }, booking);
    }

    /// <summary>
    /// Retrieve all bookings and waitlist registrations for the authenticated user
    /// </summary>
    [HttpGet("my-bookings")]
    [ProducesResponseType(typeof(IEnumerable<BookingDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetMyBookings()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var bookings = await _bookingService.GetMyBookingsAsync(userId);
        return Ok(bookings);
    }

    /// <summary>
    /// Retrieve all registered and waitlisted participants for a specific event
    /// </summary>
    [HttpGet("event/{eventId}")]
    [Authorize(Roles = $"{ApplicationDbContextSeed.RoleEventOrganiser},{ApplicationDbContextSeed.RoleSuperAdmin}")]
    [ProducesResponseType(typeof(IEnumerable<BookingDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetEventBookings(int eventId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var isSuperAdmin = User.IsInRole(ApplicationDbContextSeed.RoleSuperAdmin);

        var attendees = await _bookingService.GetEventBookingsAsync(eventId, userId, isSuperAdmin);
        return Ok(attendees);
    }

    /// <summary>
    /// Cancel a booking or waitlist entry (triggers auto-promotion from waitlist if confirmed seat is freed)
    /// </summary>
    [HttpPost("{id}/cancel")]
    [ProducesResponseType(typeof(BookingDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> CancelBooking(int id, [FromBody] CancelBookingDto? request)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var isSuperAdminOrOrganiser = User.IsInRole(ApplicationDbContextSeed.RoleSuperAdmin) ||
                                     User.IsInRole(ApplicationDbContextSeed.RoleEventOrganiser);

        var result = await _bookingService.CancelBookingAsync(id, userId, isSuperAdminOrOrganiser, request?.Reason);
        return Ok(result);
    }

    /// <summary>
    /// Mark or update attendee presence status (Present / Absent)
    /// </summary>
    [HttpPut("{id}/attendance")]
    [Authorize(Roles = $"{ApplicationDbContextSeed.RoleEventOrganiser},{ApplicationDbContextSeed.RoleSuperAdmin}")]
    [ProducesResponseType(typeof(BookingDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> UpdateAttendance(int id, [FromBody] UpdateAttendanceDto request)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var isSuperAdmin = User.IsInRole(ApplicationDbContextSeed.RoleSuperAdmin);

        var result = await _bookingService.MarkAttendanceAsync(id, request.Attended, userId, isSuperAdmin);
        return Ok(result);
    }
}
