using EventManagement.Application.Common.Exceptions;
using EventManagement.Application.DTOs.Dashboard;
using EventManagement.Application.Interfaces;
using EventManagement.Domain.Enums;
using EventManagement.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace EventManagement.Infrastructure.Services;

public class ReportService : IReportService
{
    private readonly ApplicationDbContext _context;

    public ReportService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<EventReportDto>> GetSystemReportsAsync()
    {
        var events = await _context.Events
            .AsNoTracking()
            .Include(e => e.Category)
            .Include(e => e.Organiser)
            .Include(e => e.Bookings)
            .OrderByDescending(e => e.EventDate)
            .ToListAsync();

        return events.Select(e => MapToReportDto(e)).ToList();
    }

    public async Task<IEnumerable<EventReportDto>> GetOrganiserReportsAsync(string organiserId)
    {
        var events = await _context.Events
            .AsNoTracking()
            .Include(e => e.Category)
            .Include(e => e.Organiser)
            .Include(e => e.Bookings)
            .Where(e => e.OrganiserId == organiserId)
            .OrderByDescending(e => e.EventDate)
            .ToListAsync();

        return events.Select(e => MapToReportDto(e)).ToList();
    }

    public async Task<EventReportDto> GetEventDetailedReportAsync(int eventId, string currentUserId, bool isSuperAdmin)
    {
        var e = await _context.Events
            .AsNoTracking()
            .Include(x => x.Category)
            .Include(x => x.Organiser)
            .Include(x => x.Bookings)
            .FirstOrDefaultAsync(x => x.Id == eventId);

        if (e == null)
        {
            throw new NotFoundException("Event", eventId);
        }

        if (!isSuperAdmin && e.OrganiserId != currentUserId)
        {
            throw new ForbiddenException("You are not authorized to view reports for this event.");
        }

        return MapToReportDto(e);
    }

    private static EventReportDto MapToReportDto(Domain.Entities.Event e)
    {
        var bookings = e.Bookings ?? new List<Domain.Entities.Booking>();
        var confirmed = bookings.Count(b => b.Status == BookingStatus.Confirmed);
        var waitlisted = bookings.Count(b => b.Status == BookingStatus.Waitlisted);
        var cancelled = bookings.Count(b => b.Status == BookingStatus.Cancelled);
        var attended = bookings.Count(b => b.Attended);

        return new EventReportDto
        {
            EventId = e.Id,
            Title = e.Title,
            CategoryName = e.Category?.Name ?? string.Empty,
            EventDate = e.EventDate,
            OrganiserName = e.Organiser?.FullName ?? string.Empty,
            MaxCapacity = e.MaxCapacity,
            ConfirmedCount = confirmed,
            WaitlistCount = waitlisted,
            CancelledCount = cancelled,
            AttendedCount = attended
        };
    }
}
