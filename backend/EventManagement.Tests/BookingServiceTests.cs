using EventManagement.Application.Common.Exceptions;
using EventManagement.Domain.Entities;
using EventManagement.Domain.Enums;
using EventManagement.Infrastructure.Data;
using EventManagement.Infrastructure.Services;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace EventManagement.Tests;

public class BookingServiceTests
{
    private readonly ApplicationDbContext _dbContext;
    private readonly BookingService _service;

    private readonly string _user1Id = "user-1";
    private readonly string _user2Id = "user-2";
    private readonly string _user3Id = "user-3";
    private readonly int _eventId = 1;

    public BookingServiceTests()
    {
        var dbOptions = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;
        _dbContext = new ApplicationDbContext(dbOptions);

        // Seed users
        _dbContext.Users.AddRange(
            new ApplicationUser { Id = _user1Id, UserName = "u1@test.com", Email = "u1@test.com", FullName = "User One", IsActive = true },
            new ApplicationUser { Id = _user2Id, UserName = "u2@test.com", Email = "u2@test.com", FullName = "User Two", IsActive = true },
            new ApplicationUser { Id = _user3Id, UserName = "u3@test.com", Email = "u3@test.com", FullName = "User Three", IsActive = true },
            new ApplicationUser { Id = "organiser-id", UserName = "org@test.com", Email = "org@test.com", FullName = "Organiser", IsActive = true }
        );

        // Seed category
        _dbContext.EventCategories.Add(new EventCategory { Id = 1, Name = "Workshop", Description = "Interactive", IsActive = true });

        // Seed an event with capacity 1
        _dbContext.Events.Add(new Event
        {
            Id = _eventId,
            Title = "High-Demand AI Workshop",
            Description = "Limited seats",
            CategoryId = 1,
            OrganiserId = "organiser-id",
            EventDate = DateTime.UtcNow.AddDays(5),
            StartTime = new TimeSpan(10, 0, 0),
            EndTime = new TimeSpan(12, 0, 0),
            Venue = "Room A",
            MaxCapacity = 1,
            RegistrationDeadline = DateTime.UtcNow.AddDays(4),
            CurrentRegistrationCount = 0,
            Status = EventStatus.Published,
            CreatedAt = DateTime.UtcNow
        });

        _dbContext.SaveChanges();
        _service = new BookingService(_dbContext);
    }

    [Fact]
    public async Task BookEventAsync_SeatAvailable_ReturnsConfirmedBooking()
    {
        // Act: User 1 books the single available seat
        var result = await _service.BookEventAsync(_eventId, _user1Id);

        // Assert
        Assert.NotNull(result);
        Assert.Equal(BookingStatus.Confirmed, result.Status);
        Assert.Null(result.WaitlistPosition);

        var e = await _dbContext.Events.FindAsync(_eventId);
        Assert.Equal(1, e!.CurrentRegistrationCount);

        var notification = await _dbContext.Notifications.FirstOrDefaultAsync(n => n.UserId == _user1Id);
        Assert.NotNull(notification);
        Assert.Equal(NotificationType.BookingConfirmed, notification.Type);
    }

    [Fact]
    public async Task BookEventAsync_CapacityFull_PlacesUserOnWaitlist()
    {
        // Arrange: User 1 takes the 1 available seat
        await _service.BookEventAsync(_eventId, _user1Id);

        // Act: User 2 tries to book full event
        var waitlistResult = await _service.BookEventAsync(_eventId, _user2Id);

        // Assert
        Assert.NotNull(waitlistResult);
        Assert.Equal(BookingStatus.Waitlisted, waitlistResult.Status);
        Assert.Equal(1, waitlistResult.WaitlistPosition);

        // Event confirmed count should still be 1
        var e = await _dbContext.Events.FindAsync(_eventId);
        Assert.Equal(1, e!.CurrentRegistrationCount);

        var notification = await _dbContext.Notifications.FirstOrDefaultAsync(n => n.UserId == _user2Id);
        Assert.NotNull(notification);
        Assert.Equal(NotificationType.WaitlistJoined, notification.Type);
    }

    [Fact]
    public async Task BookEventAsync_DuplicateBooking_ThrowsBadRequestException()
    {
        // Arrange: User 1 books event
        await _service.BookEventAsync(_eventId, _user1Id);

        // Act & Assert: User 1 tries to book again
        var ex = await Assert.ThrowsAsync<BadRequestException>(() =>
            _service.BookEventAsync(_eventId, _user1Id));
        Assert.Contains("already have an active registration", ex.Message);
    }

    [Fact]
    public async Task CancelBookingAsync_ConfirmedBooking_PromotesFirstWaitlistCandidate()
    {
        // Arrange:
        // User 1 gets confirmed seat
        var booking1 = await _service.BookEventAsync(_eventId, _user1Id);
        // User 2 gets waitlist position 1
        var booking2 = await _service.BookEventAsync(_eventId, _user2Id);
        // User 3 gets waitlist position 2
        var booking3 = await _service.BookEventAsync(_eventId, _user3Id);

        // Act: User 1 cancels their confirmed booking
        var cancelResult = await _service.CancelBookingAsync(booking1.Id, _user1Id, isSuperAdminOrOrganiser: false, reason: "Schedule conflict");

        // Assert:
        // Booking 1 should be cancelled
        Assert.Equal(BookingStatus.Cancelled, cancelResult.Status);

        // User 2 should be automatically promoted to Confirmed!
        var promotedBooking = await _dbContext.Bookings.FindAsync(booking2.Id);
        Assert.NotNull(promotedBooking);
        Assert.Equal(BookingStatus.Confirmed, promotedBooking.Status);
        Assert.Null(promotedBooking.WaitlistPosition);

        // User 3 should now be shifted to waitlist position 1!
        var remainingWaitlist = await _dbContext.Bookings.FindAsync(booking3.Id);
        Assert.NotNull(remainingWaitlist);
        Assert.Equal(BookingStatus.Waitlisted, remainingWaitlist.Status);
        Assert.Equal(1, remainingWaitlist.WaitlistPosition);

        // Verify promotion notification was created for User 2
        var promotionNotification = await _dbContext.Notifications
            .FirstOrDefaultAsync(n => n.UserId == _user2Id && n.Type == NotificationType.WaitlistPromoted);
        Assert.NotNull(promotionNotification);
    }

    [Fact]
    public async Task MarkAttendanceAsync_ConfirmedBooking_UpdatesStatus()
    {
        // Arrange
        var booking = await _service.BookEventAsync(_eventId, _user1Id);

        // Act
        var result = await _service.MarkAttendanceAsync(booking.Id, attended: true, currentUserId: "organiser-id", isSuperAdmin: false);

        // Assert
        Assert.True(result.Attended);
    }
}
