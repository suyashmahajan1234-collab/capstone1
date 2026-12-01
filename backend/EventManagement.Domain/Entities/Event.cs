using EventManagement.Domain.Common;
using EventManagement.Domain.Enums;

namespace EventManagement.Domain.Entities;

public class Event : BaseEntity
{
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;

    public int CategoryId { get; set; }
    public virtual EventCategory Category { get; set; } = null!;

    public DateTime EventDate { get; set; }
    public TimeSpan StartTime { get; set; }
    public TimeSpan EndTime { get; set; }
    public string Venue { get; set; } = string.Empty;
    public string? ImageUrl { get; set; }

    public string OrganiserId { get; set; } = string.Empty;
    public virtual ApplicationUser Organiser { get; set; } = null!;

    public int MaxCapacity { get; set; }
    public DateTime RegistrationDeadline { get; set; }
    public int CurrentRegistrationCount { get; set; } = 0;

    public EventStatus Status { get; set; } = EventStatus.Draft;

    // Optimistic concurrency token to prevent race conditions during booking
    public byte[]? RowVersion { get; set; }

    // Navigation properties
    public virtual ICollection<Booking> Bookings { get; set; } = new List<Booking>();
}
