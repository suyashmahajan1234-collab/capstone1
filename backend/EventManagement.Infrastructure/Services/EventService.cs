using EventManagement.Application.Common.Exceptions;
using EventManagement.Application.DTOs.Common;
using EventManagement.Application.DTOs.Events;
using EventManagement.Application.Interfaces;
using EventManagement.Domain.Entities;
using EventManagement.Domain.Enums;
using EventManagement.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace EventManagement.Infrastructure.Services;

public class EventService : IEventService
{
    private readonly ApplicationDbContext _context;

    public EventService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<PagedResultDto<EventListDto>> GetEventsAsync(EventFilterDto filter)
    {
        var query = _context.Events
            .AsNoTracking()
            .Include(e => e.Category)
            .Include(e => e.Organiser)
            .Include(e => e.Bookings)
            .AsQueryable();

        // 1. Search term (Title, Description, Venue)
        if (!string.IsNullOrWhiteSpace(filter.SearchTerm))
        {
            var search = filter.SearchTerm.Trim().ToLower();
            query = query.Where(e =>
                e.Title.ToLower().Contains(search) ||
                e.Description.ToLower().Contains(search) ||
                e.Venue.ToLower().Contains(search));
        }

        // 2. Filter by Category
        if (filter.CategoryId.HasValue && filter.CategoryId.Value > 0)
        {
            query = query.Where(e => e.CategoryId == filter.CategoryId.Value);
        }

        // 3. Filter by Status
        if (filter.Status.HasValue)
        {
            query = query.Where(e => e.Status == filter.Status.Value);
        }

        // 4. Filter by Organiser
        if (!string.IsNullOrWhiteSpace(filter.OrganiserId))
        {
            query = query.Where(e => e.OrganiserId == filter.OrganiserId);
        }

        // 5. Date Range & Upcoming Filter
        if (filter.UpcomingOnly.HasValue && filter.UpcomingOnly.Value)
        {
            query = query.Where(e => e.EventDate >= DateTime.UtcNow.Date && e.Status == EventStatus.Published);
        }

        if (filter.FromDate.HasValue)
        {
            query = query.Where(e => e.EventDate >= filter.FromDate.Value);
        }

        if (filter.ToDate.HasValue)
        {
            query = query.Where(e => e.EventDate <= filter.ToDate.Value);
        }

        // 6. Sorting
        query = filter.SortBy?.ToLower() switch
        {
            "date_desc" => query.OrderByDescending(e => e.EventDate).ThenByDescending(e => e.StartTime),
            "title_asc" => query.OrderBy(e => e.Title),
            "capacity_desc" => query.OrderByDescending(e => e.MaxCapacity),
            _ => query.OrderBy(e => e.EventDate).ThenBy(e => e.StartTime)
        };

        var totalCount = await query.CountAsync();

        var pageNumber = filter.PageNumber > 0 ? filter.PageNumber : 1;
        var pageSize = filter.PageSize > 0 ? filter.PageSize : 10;

        var items = await query
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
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

        return new PagedResultDto<EventListDto>
        {
            Items = items,
            TotalCount = totalCount,
            PageNumber = pageNumber,
            PageSize = pageSize
        };
    }

    public async Task<EventDetailDto> GetEventByIdAsync(int id)
    {
        var e = await _context.Events
            .AsNoTracking()
            .Include(x => x.Category)
            .Include(x => x.Organiser)
            .Include(x => x.Bookings)
            .FirstOrDefaultAsync(x => x.Id == id);

        if (e == null)
        {
            throw new NotFoundException("Event", id);
        }

        return MapToDetailDto(e);
    }

    public async Task<EventDetailDto> CreateEventAsync(CreateEventDto request, string organiserId)
    {
        ValidateEventDatesAndTimes(request.EventDate, request.StartTime, request.EndTime, request.RegistrationDeadline);

        var category = await _context.EventCategories.FindAsync(request.CategoryId);
        if (category == null || !category.IsActive)
        {
            throw new BadRequestException("Selected event category does not exist or is inactive.");
        }

        var organiser = await _context.Users.FindAsync(organiserId);
        if (organiser == null)
        {
            throw new NotFoundException("Organiser user", organiserId);
        }

        var newEvent = new Event
        {
            Title = request.Title.Trim(),
            Description = request.Description.Trim(),
            CategoryId = request.CategoryId,
            EventDate = request.EventDate.Date,
            StartTime = request.StartTime,
            EndTime = request.EndTime,
            Venue = request.Venue.Trim(),
            ImageUrl = request.ImageUrl?.Trim(),
            OrganiserId = organiserId,
            MaxCapacity = request.MaxCapacity,
            RegistrationDeadline = request.RegistrationDeadline,
            CurrentRegistrationCount = 0,
            Status = EventStatus.Draft,
            CreatedAt = DateTime.UtcNow
        };

        await _context.Events.AddAsync(newEvent);
        await _context.SaveChangesAsync();

        return await GetEventByIdAsync(newEvent.Id);
    }

    public async Task<EventDetailDto> UpdateEventAsync(int id, UpdateEventDto request, string currentUserId, bool isSuperAdmin)
    {
        var e = await _context.Events
            .Include(x => x.Bookings)
            .FirstOrDefaultAsync(x => x.Id == id);

        if (e == null)
        {
            throw new NotFoundException("Event", id);
        }

        VerifyEventOwnership(e, currentUserId, isSuperAdmin);

        if (e.Status == EventStatus.Completed)
        {
            throw new BadRequestException("Completed events cannot be modified.");
        }

        ValidateEventDatesAndTimes(request.EventDate, request.StartTime, request.EndTime, request.RegistrationDeadline);

        if (request.MaxCapacity < e.CurrentRegistrationCount)
        {
            throw new BadRequestException($"Maximum capacity cannot be lowered below current confirmed registrations ({e.CurrentRegistrationCount}).");
        }

        var category = await _context.EventCategories.FindAsync(request.CategoryId);
        if (category == null || !category.IsActive)
        {
            throw new BadRequestException("Selected category does not exist or is inactive.");
        }

        e.Title = request.Title.Trim();
        e.Description = request.Description.Trim();
        e.CategoryId = request.CategoryId;
        e.EventDate = request.EventDate.Date;
        e.StartTime = request.StartTime;
        e.EndTime = request.EndTime;
        e.Venue = request.Venue.Trim();
        e.ImageUrl = request.ImageUrl?.Trim();
        e.MaxCapacity = request.MaxCapacity;
        e.RegistrationDeadline = request.RegistrationDeadline;
        e.Status = request.Status;
        e.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return await GetEventByIdAsync(id);
    }

    public async Task<bool> DeleteEventAsync(int id, string currentUserId, bool isSuperAdmin)
    {
        var e = await _context.Events
            .Include(x => x.Bookings)
            .FirstOrDefaultAsync(x => x.Id == id);

        if (e == null)
        {
            throw new NotFoundException("Event", id);
        }

        VerifyEventOwnership(e, currentUserId, isSuperAdmin);

        if (e.Bookings.Any(b => b.Status == BookingStatus.Confirmed || b.Status == BookingStatus.Waitlisted))
        {
            throw new BadRequestException("Cannot delete an event with active bookings or waitlists. Please cancel the event instead.");
        }

        _context.Events.Remove(e);
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<EventDetailDto> PublishEventAsync(int id, string currentUserId, bool isSuperAdmin)
    {
        var e = await _context.Events.FindAsync(id);
        if (e == null)
        {
            throw new NotFoundException("Event", id);
        }

        VerifyEventOwnership(e, currentUserId, isSuperAdmin);

        if (e.Status == EventStatus.Published)
        {
            throw new BadRequestException("Event is already published.");
        }

        if (e.EventDate < DateTime.UtcNow.Date)
        {
            throw new BadRequestException("Cannot publish an event with a date in the past.");
        }

        if (e.RegistrationDeadline < DateTime.UtcNow)
        {
            throw new BadRequestException("Cannot publish an event whose registration deadline has already passed.");
        }

        e.Status = EventStatus.Published;
        e.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return await GetEventByIdAsync(id);
    }

    public async Task<EventDetailDto> UnpublishEventAsync(int id, string currentUserId, bool isSuperAdmin)
    {
        var e = await _context.Events
            .Include(x => x.Bookings)
            .FirstOrDefaultAsync(x => x.Id == id);

        if (e == null)
        {
            throw new NotFoundException("Event", id);
        }

        VerifyEventOwnership(e, currentUserId, isSuperAdmin);

        if (e.Status != EventStatus.Published)
        {
            throw new BadRequestException("Only published events can be moved back to draft.");
        }

        if (e.Bookings.Any(b => b.Status == BookingStatus.Confirmed))
        {
            throw new BadRequestException("Cannot unpublish an event that already has confirmed participant bookings. Use Cancel instead.");
        }

        e.Status = EventStatus.Draft;
        e.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return await GetEventByIdAsync(id);
    }

    public async Task<EventDetailDto> CancelEventAsync(int id, string currentUserId, bool isSuperAdmin, string? cancellationReason)
    {
        var e = await _context.Events
            .Include(x => x.Bookings)
            .FirstOrDefaultAsync(x => x.Id == id);

        if (e == null)
        {
            throw new NotFoundException("Event", id);
        }

        VerifyEventOwnership(e, currentUserId, isSuperAdmin);

        if (e.Status == EventStatus.Cancelled)
        {
            throw new BadRequestException("Event is already cancelled.");
        }

        e.Status = EventStatus.Cancelled;
        e.UpdatedAt = DateTime.UtcNow;

        var reason = string.IsNullOrWhiteSpace(cancellationReason) ? "Event cancelled by organiser." : cancellationReason.Trim();

        // Notify and cancel active bookings and waitlists
        var activeBookings = e.Bookings.Where(b => b.Status != BookingStatus.Cancelled).ToList();
        foreach (var booking in activeBookings)
        {
            booking.Status = BookingStatus.Cancelled;
            booking.CancellationReason = reason;
            booking.UpdatedAt = DateTime.UtcNow;

            // In-app notification
            _context.Notifications.Add(new Notification
            {
                UserId = booking.UserId,
                EventId = e.Id,
                Title = "Event Cancelled",
                Message = $"The event '{e.Title}' scheduled for {e.EventDate:MMM dd, yyyy} has been cancelled. Reason: {reason}",
                Type = NotificationType.EventCancelled,
                IsRead = false,
                CreatedAt = DateTime.UtcNow
            });
        }

        await _context.SaveChangesAsync();
        return await GetEventByIdAsync(id);
    }

    public async Task<IEnumerable<EventListDto>> GetOrganiserEventsAsync(string organiserId)
    {
        return await _context.Events
            .AsNoTracking()
            .Include(e => e.Category)
            .Include(e => e.Organiser)
            .Include(e => e.Bookings)
            .Where(e => e.OrganiserId == organiserId)
            .OrderByDescending(e => e.CreatedAt)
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
    }

    private static void ValidateEventDatesAndTimes(DateTime eventDate, TimeSpan startTime, TimeSpan endTime, DateTime deadline)
    {
        if (eventDate.Date < DateTime.UtcNow.Date)
        {
            throw new BadRequestException("Event date cannot be in the past.");
        }

        if (startTime >= endTime)
        {
            throw new BadRequestException("Start time must be earlier than end time.");
        }

        if (deadline > eventDate)
        {
            throw new BadRequestException("Registration deadline cannot be after the event date.");
        }
    }

    private static void VerifyEventOwnership(Event e, string currentUserId, bool isSuperAdmin)
    {
        if (!isSuperAdmin && e.OrganiserId != currentUserId)
        {
            throw new ForbiddenException("You do not have permission to manage this event.");
        }
    }

    private static EventDetailDto MapToDetailDto(Event e)
    {
        return new EventDetailDto
        {
            Id = e.Id,
            Title = e.Title,
            Description = e.Description,
            CategoryId = e.CategoryId,
            CategoryName = e.Category?.Name ?? string.Empty,
            EventDate = e.EventDate,
            StartTime = e.StartTime,
            EndTime = e.EndTime,
            Venue = e.Venue,
            ImageUrl = e.ImageUrl,
            OrganiserId = e.OrganiserId,
            OrganiserName = e.Organiser?.FullName ?? string.Empty,
            MaxCapacity = e.MaxCapacity,
            CurrentRegistrationCount = e.CurrentRegistrationCount,
            WaitlistCount = e.Bookings?.Count(b => b.Status == BookingStatus.Waitlisted) ?? 0,
            RegistrationDeadline = e.RegistrationDeadline,
            Status = e.Status,
            CreatedAt = e.CreatedAt
        };
    }
}
