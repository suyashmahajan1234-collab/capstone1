using EventManagement.Application.DTOs.Bookings;
using EventManagement.Application.DTOs.Events;
using EventManagement.Application.DTOs.Notifications;

namespace EventManagement.Application.DTOs.Dashboard;

public class AdminDashboardDto
{
    public int TotalUsers { get; set; }
    public int TotalOrganisers { get; set; }
    public int TotalParticipants { get; set; }
    public int TotalEvents { get; set; }
    public int UpcomingEvents { get; set; }
    public int CancelledEvents { get; set; }
    public int CompletedEvents { get; set; }
    public int TotalBookings { get; set; }
    public int TotalConfirmedBookings { get; set; }
    public int TotalWaitlistedBookings { get; set; }
    public int TotalCancelledBookings { get; set; }
    public double OverallCapacityUtilization { get; set; }
    public IEnumerable<EventListDto> RecentEvents { get; set; } = new List<EventListDto>();
}

public class OrganiserDashboardDto
{
    public int TotalEventsCreated { get; set; }
    public int UpcomingEvents { get; set; }
    public int TotalRegistrations { get; set; }
    public int TotalAvailableSeats { get; set; }
    public int TotalWaitlistedParticipants { get; set; }
    public double AverageAttendanceRate { get; set; }
    public IEnumerable<EventListDto> MyEvents { get; set; } = new List<EventListDto>();
}

public class ParticipantDashboardDto
{
    public int UpcomingEventsCount { get; set; }
    public int TotalBookingsCount { get; set; }
    public int WaitlistedCount { get; set; }
    public int CancelledCount { get; set; }
    public IEnumerable<BookingDto> UpcomingBookings { get; set; } = new List<BookingDto>();
    public IEnumerable<NotificationDto> RecentNotifications { get; set; } = new List<NotificationDto>();
}

public class EventReportDto
{
    public int EventId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string CategoryName { get; set; } = string.Empty;
    public DateTime EventDate { get; set; }
    public string OrganiserName { get; set; } = string.Empty;
    public int MaxCapacity { get; set; }
    public int ConfirmedCount { get; set; }
    public int WaitlistCount { get; set; }
    public int CancelledCount { get; set; }
    public int AttendedCount { get; set; }
    public double AttendanceRate => ConfirmedCount > 0 ? Math.Round((double)AttendedCount / ConfirmedCount * 100, 1) : 0;
    public double CapacityUtilization => MaxCapacity > 0 ? Math.Round((double)ConfirmedCount / MaxCapacity * 100, 1) : 0;
}
