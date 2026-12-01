using EventManagement.Application.DTOs.Bookings;

namespace EventManagement.Application.Interfaces;

public interface IBookingService
{
    Task<BookingDto> BookEventAsync(int eventId, string userId);
    Task<BookingDto> CancelBookingAsync(int bookingId, string userId, bool isSuperAdminOrOrganiser, string? reason);
    Task<IEnumerable<BookingDto>> GetMyBookingsAsync(string userId);
    Task<IEnumerable<BookingDto>> GetEventBookingsAsync(int eventId, string currentUserId, bool isSuperAdmin);
    Task<BookingDto> MarkAttendanceAsync(int bookingId, bool attended, string currentUserId, bool isSuperAdmin);
}
