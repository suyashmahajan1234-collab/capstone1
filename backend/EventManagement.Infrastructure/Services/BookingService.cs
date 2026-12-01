using EventManagement.Application.Common.Exceptions;
using EventManagement.Application.DTOs.Bookings;
using EventManagement.Application.Interfaces;
using EventManagement.Domain.Entities;
using EventManagement.Domain.Enums;
using EventManagement.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace EventManagement.Infrastructure.Services;

public class BookingService : IBookingService
{
    private readonly ApplicationDbContext _context;

    public BookingService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<BookingDto> BookEventAsync(int eventId, string userId)
    {
        const int maxRetries = 3;
        var retryCount = 0;

        while (true)
        {
            try
            {
                var user = await _context.Users.FindAsync(userId);
                if (user == null)
                {
                    throw new NotFoundException("User", userId);
                }

                var e = await _context.Events
                    .Include(x => x.Bookings)
                    .FirstOrDefaultAsync(x => x.Id == eventId);

                if (e == null)
                {
                    throw new NotFoundException("Event", eventId);
                }

                if (e.Status != EventStatus.Published)
                {
                    throw new BadRequestException("Registrations are only permitted for published events.");
                }

                if (DateTime.UtcNow > e.RegistrationDeadline)
                {
                    throw new BadRequestException("The registration deadline for this event has passed.");
                }

                if (e.EventDate.Date < DateTime.UtcNow.Date)
                {
                    throw new BadRequestException("Cannot register for an event that has already occurred.");
                }

                // Check for duplicate active registration
                var hasActiveBooking = await _context.Bookings.AnyAsync(b =>
                    b.EventId == eventId &&
                    b.UserId == userId &&
                    (b.Status == BookingStatus.Confirmed || b.Status == BookingStatus.Waitlisted));

                if (hasActiveBooking)
                {
                    throw new BadRequestException("You already have an active registration or waitlist entry for this event.");
                }

                Booking booking;
                if (e.CurrentRegistrationCount < e.MaxCapacity)
                {
                    // Seat available -> Confirm booking
                    e.CurrentRegistrationCount++;
                    booking = new Booking
                    {
                        EventId = eventId,
                        UserId = userId,
                        BookingDate = DateTime.UtcNow,
                        Status = BookingStatus.Confirmed,
                        WaitlistPosition = null,
                        Attended = false,
                        CreatedAt = DateTime.UtcNow
                    };

                    _context.Bookings.Add(booking);

                    // Confirmation notification
                    _context.Notifications.Add(new Notification
                    {
                        UserId = userId,
                        EventId = eventId,
                        Title = "Booking Confirmed!",
                        Message = $"Your seat for '{e.Title}' on {e.EventDate:MMM dd, yyyy} has been successfully confirmed.",
                        Type = NotificationType.BookingConfirmed,
                        IsRead = false,
                        CreatedAt = DateTime.UtcNow
                    });
                }
                else
                {
                    // Full capacity -> Place on Waitlist
                    var currentWaitlistCount = await _context.Bookings
                        .CountAsync(b => b.EventId == eventId && b.Status == BookingStatus.Waitlisted);

                    var nextPosition = currentWaitlistCount + 1;

                    booking = new Booking
                    {
                        EventId = eventId,
                        UserId = userId,
                        BookingDate = DateTime.UtcNow,
                        Status = BookingStatus.Waitlisted,
                        WaitlistPosition = nextPosition,
                        Attended = false,
                        CreatedAt = DateTime.UtcNow
                    };

                    _context.Bookings.Add(booking);

                    // Waitlist notification
                    _context.Notifications.Add(new Notification
                    {
                        UserId = userId,
                        EventId = eventId,
                        Title = "Joined Event Waitlist",
                        Message = $"'{e.Title}' is currently at full capacity. You are placed on the waitlist at position #{nextPosition}.",
                        Type = NotificationType.WaitlistJoined,
                        IsRead = false,
                        CreatedAt = DateTime.UtcNow
                    });
                }

                await _context.SaveChangesAsync();
                return await GetBookingByIdAsync(booking.Id);
            }
            catch (DbUpdateConcurrencyException)
            {
                retryCount++;
                if (retryCount >= maxRetries)
                {
                    throw new BadRequestException("High booking traffic detected. Please try registering again.");
                }

                // Clear tracked changes and retry
                _context.ChangeTracker.Clear();
                await Task.Delay(50 * retryCount);
            }
        }
    }

    public async Task<BookingDto> CancelBookingAsync(int bookingId, string userId, bool isSuperAdminOrOrganiser, string? reason)
    {
        var booking = await _context.Bookings
            .Include(b => b.Event)
            .Include(b => b.User)
            .FirstOrDefaultAsync(b => b.Id == bookingId);

        if (booking == null)
        {
            throw new NotFoundException("Booking", bookingId);
        }

        // Verify authorization: only the participant or an authorised organiser/admin can cancel
        if (!isSuperAdminOrOrganiser && booking.UserId != userId)
        {
            throw new ForbiddenException("You are not authorized to cancel this booking.");
        }

        if (booking.Status == BookingStatus.Cancelled)
        {
            throw new BadRequestException("This booking is already cancelled.");
        }

        var previousStatus = booking.Status;
        var cancellationReason = string.IsNullOrWhiteSpace(reason) ? "Cancelled by participant." : reason.Trim();

        booking.Status = BookingStatus.Cancelled;
        booking.CancellationReason = cancellationReason;
        booking.WaitlistPosition = null;
        booking.UpdatedAt = DateTime.UtcNow;

        var e = booking.Event;

        // Notification for participant
        _context.Notifications.Add(new Notification
        {
            UserId = booking.UserId,
            EventId = e.Id,
            Title = "Booking Cancelled",
            Message = $"Your registration for '{e.Title}' has been cancelled. Reason: {cancellationReason}",
            Type = NotificationType.BookingCancelled,
            IsRead = false,
            CreatedAt = DateTime.UtcNow
        });

        if (previousStatus == BookingStatus.Confirmed)
        {
            e.CurrentRegistrationCount = Math.Max(0, e.CurrentRegistrationCount - 1);

            // AUTO-PROMOTION ENGINE:
            // Check if there is someone on the waitlist to promote
            var waitlistedCandidate = await _context.Bookings
                .Include(b => b.User)
                .Where(b => b.EventId == e.Id && b.Status == BookingStatus.Waitlisted)
                .OrderBy(b => b.WaitlistPosition)
                .FirstOrDefaultAsync();

            if (waitlistedCandidate != null)
            {
                // Promote candidate
                waitlistedCandidate.Status = BookingStatus.Confirmed;
                waitlistedCandidate.WaitlistPosition = null;
                waitlistedCandidate.UpdatedAt = DateTime.UtcNow;
                e.CurrentRegistrationCount++;

                // Notify candidate of automatic promotion
                _context.Notifications.Add(new Notification
                {
                    UserId = waitlistedCandidate.UserId,
                    EventId = e.Id,
                    Title = "Congratulations! You're In!",
                    Message = $"A seat opened up for '{e.Title}' on {e.EventDate:MMM dd, yyyy}! Your registration has been automatically promoted from the waitlist to Confirmed.",
                    Type = NotificationType.WaitlistPromoted,
                    IsRead = false,
                    CreatedAt = DateTime.UtcNow
                });

                // Re-sequence remaining waitlist positions (1, 2, 3...)
                var remainingWaitlist = await _context.Bookings
                    .Where(b => b.EventId == e.Id && b.Status == BookingStatus.Waitlisted && b.Id != waitlistedCandidate.Id)
                    .OrderBy(b => b.WaitlistPosition)
                    .ToListAsync();

                var seq = 1;
                foreach (var item in remainingWaitlist)
                {
                    item.WaitlistPosition = seq++;
                    item.UpdatedAt = DateTime.UtcNow;
                }
            }
        }
        else if (previousStatus == BookingStatus.Waitlisted)
        {
            // Re-sequence remaining waitlist entries
            var remainingWaitlist = await _context.Bookings
                .Where(b => b.EventId == e.Id && b.Status == BookingStatus.Waitlisted && b.Id != booking.Id)
                .OrderBy(b => b.WaitlistPosition)
                .ToListAsync();

            var seq = 1;
            foreach (var item in remainingWaitlist)
            {
                item.WaitlistPosition = seq++;
                item.UpdatedAt = DateTime.UtcNow;
            }
        }

        await _context.SaveChangesAsync();
        return await GetBookingByIdAsync(booking.Id);
    }

    public async Task<IEnumerable<BookingDto>> GetMyBookingsAsync(string userId)
    {
        return await _context.Bookings
            .AsNoTracking()
            .Include(b => b.Event)
            .Include(b => b.User)
            .Where(b => b.UserId == userId)
            .OrderByDescending(b => b.BookingDate)
            .Select(b => MapToDto(b))
            .ToListAsync();
    }

    public async Task<IEnumerable<BookingDto>> GetEventBookingsAsync(int eventId, string currentUserId, bool isSuperAdmin)
    {
        var e = await _context.Events.FindAsync(eventId);
        if (e == null)
        {
            throw new NotFoundException("Event", eventId);
        }

        if (!isSuperAdmin && e.OrganiserId != currentUserId)
        {
            throw new ForbiddenException("You are not authorized to view participants for this event.");
        }

        return await _context.Bookings
            .AsNoTracking()
            .Include(b => b.Event)
            .Include(b => b.User)
            .Where(b => b.EventId == eventId)
            .OrderBy(b => b.Status)
            .ThenBy(b => b.WaitlistPosition)
            .ThenByDescending(b => b.BookingDate)
            .Select(b => MapToDto(b))
            .ToListAsync();
    }

    public async Task<BookingDto> MarkAttendanceAsync(int bookingId, bool attended, string currentUserId, bool isSuperAdmin)
    {
        var booking = await _context.Bookings
            .Include(b => b.Event)
            .Include(b => b.User)
            .FirstOrDefaultAsync(b => b.Id == bookingId);

        if (booking == null)
        {
            throw new NotFoundException("Booking", bookingId);
        }

        if (!isSuperAdmin && booking.Event.OrganiserId != currentUserId)
        {
            throw new ForbiddenException("You do not have permission to manage attendance for this event.");
        }

        if (booking.Status != BookingStatus.Confirmed)
        {
            throw new BadRequestException("Attendance can only be marked for confirmed bookings.");
        }

        booking.Attended = attended;
        booking.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return MapToDto(booking);
    }

    private async Task<BookingDto> GetBookingByIdAsync(int id)
    {
        var booking = await _context.Bookings
            .AsNoTracking()
            .Include(b => b.Event)
            .Include(b => b.User)
            .FirstOrDefaultAsync(b => b.Id == id);

        if (booking == null)
        {
            throw new NotFoundException("Booking", id);
        }

        return MapToDto(booking);
    }

    private static BookingDto MapToDto(Booking b)
    {
        return new BookingDto
        {
            Id = b.Id,
            EventId = b.EventId,
            EventTitle = b.Event?.Title ?? string.Empty,
            EventDate = b.Event?.EventDate ?? DateTime.MinValue,
            StartTime = b.Event?.StartTime ?? TimeSpan.Zero,
            EndTime = b.Event?.EndTime ?? TimeSpan.Zero,
            Venue = b.Event?.Venue ?? string.Empty,
            EventImageUrl = b.Event?.ImageUrl,
            UserId = b.UserId,
            UserName = b.User?.FullName ?? string.Empty,
            UserEmail = b.User?.Email ?? string.Empty,
            BookingDate = b.BookingDate,
            Status = b.Status,
            WaitlistPosition = b.WaitlistPosition,
            CancellationReason = b.CancellationReason,
            Attended = b.Attended
        };
    }
}
