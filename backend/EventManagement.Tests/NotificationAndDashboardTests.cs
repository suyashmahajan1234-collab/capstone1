using EventManagement.Domain.Entities;
using EventManagement.Domain.Enums;
using EventManagement.Infrastructure.Data;
using EventManagement.Infrastructure.Services;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Moq;
using Xunit;

namespace EventManagement.Tests;

public class NotificationAndDashboardTests
{
    private readonly ApplicationDbContext _dbContext;
    private readonly NotificationService _notificationService;
    private readonly DashboardService _dashboardService;
    private readonly string _testUserId = "user-notify-test";

    public NotificationAndDashboardTests()
    {
        var dbOptions = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;
        _dbContext = new ApplicationDbContext(dbOptions);

        var user = new ApplicationUser
        {
            Id = _testUserId,
            UserName = "notify@test.com",
            Email = "notify@test.com",
            FullName = "Test Notify User",
            IsActive = true
        };
        _dbContext.Users.Add(user);

        // Seed 3 notifications
        _dbContext.Notifications.AddRange(
            new Notification
            {
                Id = 1,
                UserId = _testUserId,
                Title = "Alert 1",
                Message = "Message 1",
                Type = NotificationType.BookingConfirmed,
                IsRead = false,
                CreatedAt = DateTime.UtcNow.AddMinutes(-10)
            },
            new Notification
            {
                Id = 2,
                UserId = _testUserId,
                Title = "Alert 2",
                Message = "Message 2",
                Type = NotificationType.EventReminder,
                IsRead = false,
                CreatedAt = DateTime.UtcNow.AddMinutes(-5)
            },
            new Notification
            {
                Id = 3,
                UserId = _testUserId,
                Title = "Alert 3",
                Message = "Message 3",
                Type = NotificationType.WaitlistPromoted,
                IsRead = true,
                CreatedAt = DateTime.UtcNow.AddMinutes(-1)
            }
        );

        _dbContext.SaveChanges();

        _notificationService = new NotificationService(_dbContext);

        var userStore = new Mock<IUserStore<ApplicationUser>>();
        var userManager = new Mock<UserManager<ApplicationUser>>(
            userStore.Object, null!, null!, null!, null!, null!, null!, null!, null!);

        _dashboardService = new DashboardService(_dbContext, userManager.Object);
    }

    [Fact]
    public async Task GetUserNotificationsAsync_ReturnsOrderedUserNotifications()
    {
        var result = (await _notificationService.GetUserNotificationsAsync(_testUserId)).ToList();

        Assert.Equal(3, result.Count);
        Assert.Equal("Alert 3", result[0].Title); // newest first
    }

    [Fact]
    public async Task GetUnreadCountAsync_ReturnsCorrectCount()
    {
        var unreadCount = await _notificationService.GetUnreadCountAsync(_testUserId);
        Assert.Equal(2, unreadCount);
    }

    [Fact]
    public async Task MarkAsReadAsync_ValidNotification_SetsIsReadTrue()
    {
        var success = await _notificationService.MarkAsReadAsync(1, _testUserId);
        Assert.True(success);

        var updated = await _dbContext.Notifications.FindAsync(1);
        Assert.True(updated!.IsRead);

        var unreadCount = await _notificationService.GetUnreadCountAsync(_testUserId);
        Assert.Equal(1, unreadCount);
    }

    [Fact]
    public async Task MarkAllAsReadAsync_MultipleUnread_SetsAllToRead()
    {
        var success = await _notificationService.MarkAllAsReadAsync(_testUserId);
        Assert.True(success);

        var unreadCount = await _notificationService.GetUnreadCountAsync(_testUserId);
        Assert.Equal(0, unreadCount);
    }

    [Fact]
    public async Task GetParticipantDashboardAsync_ReturnsAggregatedMetrics()
    {
        var result = await _dashboardService.GetParticipantDashboardAsync(_testUserId);

        Assert.NotNull(result);
        Assert.Equal(0, result.UpcomingEventsCount);
        Assert.Equal(0, result.WaitlistedCount);
        Assert.Equal(3, result.RecentNotifications.Count());
    }
}
