using EventManagement.Application.DTOs.Bookings;
using EventManagement.Application.DTOs.Dashboard;
using EventManagement.Application.DTOs.Events;
using EventManagement.Application.DTOs.Notifications;
using EventManagement.Application.Interfaces;
using EventManagement.Domain.Entities;
using EventManagement.Domain.Enums;
using EventManagement.Infrastructure.Data;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace EventManagement.Infrastructure.Services;

public class DashboardService : IDashboardService
{
    private readonly ApplicationDbContext _context;
    private readonly UserManager<ApplicationUser> _userManager;

    public DashboardService(
        ApplicationDbContext context,
        UserManager<ApplicationUser> userManager)
    {
        _context = context;
        _userManager = userManager;
    }

    public async Task<AdminDashboardDto> GetAdminDashboardAsync()
    {
        var totalUsers = await _userManager.Users.CountAsync();
        var organisers = await _userManager.GetUsersInRoleAsync(ApplicationDbContextSeed.RoleEventOrganiser);
        var participants = await _userManager.GetUsersInRoleAsync(ApplicationDbContextSeed.RoleParticipant);

        var events = await _context.Events.AsNoTracking().ToListAsync();
        var now = DateTime.UtcNow.Date;

        var totalEvents = events.Count;
        var upcomingEvents = events.Count(e => e.EventDate >= now && e.Status == EventStatus.Published);
        var cancelledEvents = events.Count(e => e.Status == EventStatus.Cancelled);
        var completedEvents = events.Count(e => e.EventDate < now || e.Status == EventStatus.Completed);

        var totalCapacity = events.Where(e => e.Status == EventStatus.Published).Sum(e => e.MaxCapacity);
        var totalConfirmedRegistrations = events.Where(e => e.Status == EventStatus.Published).Sum(e => e.CurrentRegistrationCount);

        var totalBookings = await _context.Bookings.CountAsync();
        var confirmedBookings = await _context.Bookings.CountAsync(b => b.Status == BookingStatus.Confirmed);
        var waitlistedBookings = await _context.Bookings.CountAsync(b => b.Status == BookingStatus.Waitlisted);
        var cancelledBookings = await _context.Bookings.CountAsync(b => b.Status == BookingStatus.Cancelled);

        var utilization = totalCapacity > 0
            ? Math.Round((double)totalConfirmedRegistrations / totalCapacity * 100, 1)
            : 0;

        var recentEvents = await _context.Events
            .AsNoTracking()
            .Include(e => e.Category)
            .Include(e => e.Organiser)
            .Include(e => e.Bookings)
            .OrderByDescending(e => e.CreatedAt)
            .Take(5)
            .Select(e => new EventListDto
            {
                Id = e.Id,
                Title = e.Title,
                Description = e.Description,
                CategoryId = e.CategoryId,
                CategoryName = e.Category.Name,
                EventDate = e.EventDate,
                StartTime = e.StartTime,
                EndTime = e.EndTime,
                Venue = e.Venue,
                ImageUrl = e.ImageUrl,
                OrganiserId = e.OrganiserId,
                OrganiserName = e.Organiser.FullName,
                MaxCapacity = e.MaxCapacity,
                CurrentRegistrationCount = e.CurrentRegistrationCount,
                WaitlistCount = e.Bookings.Count(b => b.Status == BookingStatus.Waitlisted),
                RegistrationDeadline = e.RegistrationDeadline,
                Status = e.Status,
                CreatedAt = e.CreatedAt
            })
            .ToListAsync();

        return new AdminDashboardDto
        {
            TotalUsers = totalUsers,
            TotalOrganisers = organisers.Count,
            TotalParticipants = participants.Count,
            TotalEvents = totalEvents,
            UpcomingEvents = upcomingEvents,
            CancelledEvents = cancelledEvents,
            CompletedEvents = completedEvents,
            TotalBookings = totalBookings,
            TotalConfirmedBookings = confirmedBookings,
            TotalWaitlistedBookings = waitlistedBookings,
            TotalCancelledBookings = cancelledBookings,
            OverallCapacityUtilization = utilization,
            RecentEvents = recentEvents
        };
    }

    public async Task<OrganiserDashboardDto> GetOrganiserDashboardAsync(string organiserId)
    {
        var events = await _context.Events
            .AsNoTracking()
            .Include(e => e.Category)
            .Include(e => e.Organiser)
            .Include(e => e.Bookings)
            .Where(e => e.OrganiserId == organiserId)
            .ToListAsync();

        var now = DateTime.UtcNow.Date;
        var totalEvents = events.Count;
        var upcomingEvents = events.Count(e => e.EventDate >= now && e.Status == EventStatus.Published);
        var totalRegistrations = events.Sum(e => e.CurrentRegistrationCount);
        var totalCapacity = events.Sum(e => e.MaxCapacity);
        var availableSeats = Math.Max(0, totalCapacity - totalRegistrations);
        var waitlistedCount = events.SelectMany(e => e.Bookings).Count(b => b.Status == BookingStatus.Waitlisted);

        // Average attendance calculation for completed events
        var completedEvents = events.Where(e => e.EventDate < now).ToList();
        double avgAttendance = 0;
        if (completedEvents.Any())
        {
            var totalAttendees = completedEvents.SelectMany(e => e.Bookings).Count(b => b.Attended);
            var totalConfirmed = completedEvents.SelectMany(e => e.Bookings).Count(b => b.Status == BookingStatus.Confirmed);
            avgAttendance = totalConfirmed > 0 ? Math.Round((double)totalAttendees / totalConfirmed * 100, 1) : 0;
        }

        var myEventsList = events
            .OrderByDescending(e => e.CreatedAt)
            .Take(6)
            .Select(e => new EventListDto
            {
                Id = e.Id,
                Title = e.Title,
                Description = e.Description,
                CategoryId = e.CategoryId,
                CategoryName = e.Category.Name,
                EventDate = e.EventDate,
                StartTime = e.StartTime,
                EndTime = e.EndTime,
                Venue = e.Venue,
                ImageUrl = e.ImageUrl,
                OrganiserId = e.OrganiserId,
                OrganiserName = e.Organiser.FullName,
                MaxCapacity = e.MaxCapacity,
                CurrentRegistrationCount = e.CurrentRegistrationCount,
                WaitlistCount = e.Bookings.Count(b => b.Status == BookingStatus.Waitlisted),
                RegistrationDeadline = e.RegistrationDeadline,
                Status = e.Status,
                CreatedAt = e.CreatedAt
            })
            .ToList();

        return new OrganiserDashboardDto
        {
            TotalEventsCreated = totalEvents,
            UpcomingEvents = upcomingEvents,
            TotalRegistrations = totalRegistrations,
            TotalAvailableSeats = availableSeats,
            TotalWaitlistedParticipants = waitlistedCount,
            AverageAttendanceRate = avgAttendance,
            MyEvents = myEventsList
        };
    }

    public async Task<ParticipantDashboardDto> GetParticipantDashboardAsync(string participantId)
    {
        var bookings = await _context.Bookings
            .AsNoTracking()
            .Include(b => b.Event)
            .Include(b => b.User)
            .Where(b => b.UserId == participantId)
            .ToListAsync();

        var now = DateTime.UtcNow.Date;
        var upcomingBookings = bookings
            .Where(b => b.Event.EventDate >= now && b.Status == BookingStatus.Confirmed)
            .OrderBy(b => b.Event.EventDate)
            .Select(b => new BookingDto
            {
                Id = b.Id,
                EventId = b.EventId,
                EventTitle = b.Event.Title,
                EventDate = b.Event.EventDate,
                StartTime = b.Event.StartTime,
                EndTime = b.Event.EndTime,
                Venue = b.Event.Venue,
                EventImageUrl = b.Event.ImageUrl,
                UserId = b.UserId,
                UserName = b.User.FullName,
                UserEmail = b.User.Email ?? string.Empty,
                BookingDate = b.BookingDate,
                Status = b.Status,
                WaitlistPosition = b.WaitlistPosition,
                CancellationReason = b.CancellationReason,
                Attended = b.Attended
            })
            .ToList();

        var recentNotifications = await _context.Notifications
            .AsNoTracking()
            .Include(n => n.Event)
            .Where(n => n.UserId == participantId)
            .OrderByDescending(n => n.CreatedAt)
            .Take(5)
            .Select(n => new NotificationDto
            {
                Id = n.Id,
                UserId = n.UserId,
                Title = n.Title,
                Message = n.Message,
                Type = n.Type,
                IsRead = n.IsRead,
                CreatedAt = n.CreatedAt,
                EventId = n.EventId,
                EventTitle = n.Event != null ? n.Event.Title : null
            })
            .ToListAsync();

        return new ParticipantDashboardDto
        {
            UpcomingEventsCount = upcomingBookings.Count,
            TotalBookingsCount = bookings.Count,
            WaitlistedCount = bookings.Count(b => b.Status == BookingStatus.Waitlisted),
            CancelledCount = bookings.Count(b => b.Status == BookingStatus.Cancelled),
            UpcomingBookings = upcomingBookings,
            RecentNotifications = recentNotifications
        };
    }
}
