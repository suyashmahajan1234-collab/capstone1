using System.ComponentModel.DataAnnotations;
using EventManagement.Domain.Enums;

namespace EventManagement.Application.DTOs.Events;

public class CreateEventDto
{
    [Required(ErrorMessage = "Event title is required.")]
    [StringLength(200, MinimumLength = 3, ErrorMessage = "Title must be between 3 and 200 characters.")]
    public string Title { get; set; } = string.Empty;

    [Required(ErrorMessage = "Event description is required.")]
    [StringLength(4000, MinimumLength = 10, ErrorMessage = "Description must be between 10 and 4000 characters.")]
    public string Description { get; set; } = string.Empty;

    [Required(ErrorMessage = "Category is required.")]
    public int CategoryId { get; set; }

    [Required(ErrorMessage = "Event date is required.")]
    public DateTime EventDate { get; set; }

    [Required(ErrorMessage = "Start time is required.")]
    public TimeSpan StartTime { get; set; }

    [Required(ErrorMessage = "End time is required.")]
    public TimeSpan EndTime { get; set; }

    [Required(ErrorMessage = "Venue is required.")]
    [StringLength(250, ErrorMessage = "Venue cannot exceed 250 characters.")]
    public string Venue { get; set; } = string.Empty;

    [Url(ErrorMessage = "Invalid image URL format.")]
    [StringLength(1000, ErrorMessage = "Image URL cannot exceed 1000 characters.")]
    public string? ImageUrl { get; set; }

    [Range(1, 100000, ErrorMessage = "Maximum capacity must be at least 1.")]
    public int MaxCapacity { get; set; }

    [Required(ErrorMessage = "Registration deadline is required.")]
    public DateTime RegistrationDeadline { get; set; }
}

public class UpdateEventDto : CreateEventDto
{
    public EventStatus Status { get; set; }
}

public class EventListDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public int CategoryId { get; set; }
    public string CategoryName { get; set; } = string.Empty;
    public DateTime EventDate { get; set; }
    public TimeSpan StartTime { get; set; }
    public TimeSpan EndTime { get; set; }
    public string Venue { get; set; } = string.Empty;
    public string? ImageUrl { get; set; }
    public string OrganiserId { get; set; } = string.Empty;
    public string OrganiserName { get; set; } = string.Empty;
    public int MaxCapacity { get; set; }
    public int CurrentRegistrationCount { get; set; }
    public int AvailableSeats => Math.Max(0, MaxCapacity - CurrentRegistrationCount);
    public int WaitlistCount { get; set; }
    public DateTime RegistrationDeadline { get; set; }
    public EventStatus Status { get; set; }
    public DateTime CreatedAt { get; set; }
    public bool IsRegistrationOpen => Status == EventStatus.Published && DateTime.UtcNow <= RegistrationDeadline;
}

public class EventDetailDto : EventListDto
{
    public bool IsFull => CurrentRegistrationCount >= MaxCapacity;
}

public class EventFilterDto
{
    public string? SearchTerm { get; set; }
    public int? CategoryId { get; set; }
    public EventStatus? Status { get; set; }
    public DateTime? FromDate { get; set; }
    public DateTime? ToDate { get; set; }
    public string? OrganiserId { get; set; }
    public bool? UpcomingOnly { get; set; }

    // Sorting: "date_asc", "date_desc", "title_asc", "capacity_desc"
    public string? SortBy { get; set; } = "date_asc";

    public int PageNumber { get; set; } = 1;
    public int PageSize { get; set; } = 10;
}
