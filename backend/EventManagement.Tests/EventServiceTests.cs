using EventManagement.Application.Common.Exceptions;
using EventManagement.Application.DTOs.Events;
using EventManagement.Domain.Entities;
using EventManagement.Domain.Enums;
using EventManagement.Infrastructure.Data;
using EventManagement.Infrastructure.Services;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace EventManagement.Tests;

public class EventServiceTests
{
    private readonly ApplicationDbContext _dbContext;
    private readonly EventService _service;
    private readonly string _testOrganiserId = "org-101";

    public EventServiceTests()
    {
        var dbOptions = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;
        _dbContext = new ApplicationDbContext(dbOptions);

        // Seed basic category and user
        _dbContext.EventCategories.Add(new EventCategory
        {
            Id = 1,
            Name = "Tech Conference",
            Description = "Tech events",
            IsActive = true
        });

        _dbContext.Users.Add(new ApplicationUser
        {
            Id = _testOrganiserId,
            UserName = "organiser@test.com",
            Email = "organiser@test.com",
            FullName = "Organiser One",
            IsActive = true
        });

        _dbContext.SaveChanges();

        _service = new EventService(_dbContext);
    }

    [Fact]
    public async Task CreateEventAsync_ValidData_CreatesEventWithDraftStatus()
    {
        // Arrange
        var request = new CreateEventDto
        {
            Title = "Cloud Architecture 2026",
            Description = "A deep dive into distributed systems.",
            CategoryId = 1,
            EventDate = DateTime.UtcNow.AddDays(10),
            StartTime = new TimeSpan(10, 0, 0),
            EndTime = new TimeSpan(16, 0, 0),
            Venue = "Virtual Hall 1",
            MaxCapacity = 100,
            RegistrationDeadline = DateTime.UtcNow.AddDays(8)
        };

        // Act
        var result = await _service.CreateEventAsync(request, _testOrganiserId);

        // Assert
        Assert.NotNull(result);
        Assert.Equal("Cloud Architecture 2026", result.Title);
        Assert.Equal(EventStatus.Draft, result.Status);
        Assert.Equal(100, result.MaxCapacity);
        Assert.Equal(0, result.CurrentRegistrationCount);
    }

    [Fact]
    public async Task CreateEventAsync_PastEventDate_ThrowsBadRequestException()
    {
        // Arrange
        var request = new CreateEventDto
        {
            Title = "Past Event",
            Description = "An invalid event with past date.",
            CategoryId = 1,
            EventDate = DateTime.UtcNow.AddDays(-2),
            StartTime = new TimeSpan(10, 0, 0),
            EndTime = new TimeSpan(16, 0, 0),
            Venue = "Hall B",
            MaxCapacity = 50,
            RegistrationDeadline = DateTime.UtcNow.AddDays(-3)
        };

        // Act & Assert
        var ex = await Assert.ThrowsAsync<BadRequestException>(() => _service.CreateEventAsync(request, _testOrganiserId));
        Assert.Contains("Event date cannot be in the past", ex.Message);
    }

    [Fact]
    public async Task CreateEventAsync_RegistrationDeadlineAfterEventDate_ThrowsBadRequestException()
    {
        // Arrange
        var request = new CreateEventDto
        {
            Title = "Invalid Deadline Event",
            Description = "Deadline is set after event date.",
            CategoryId = 1,
            EventDate = DateTime.UtcNow.AddDays(5),
            StartTime = new TimeSpan(10, 0, 0),
            EndTime = new TimeSpan(16, 0, 0),
            Venue = "Hall C",
            MaxCapacity = 50,
            RegistrationDeadline = DateTime.UtcNow.AddDays(7) // After EventDate!
        };

        // Act & Assert
        var ex = await Assert.ThrowsAsync<BadRequestException>(() => _service.CreateEventAsync(request, _testOrganiserId));
        Assert.Contains("deadline cannot be after the event date", ex.Message);
    }

    [Fact]
    public async Task CreateEventAsync_StartTimeAfterEndTime_ThrowsBadRequestException()
    {
        // Arrange
        var request = new CreateEventDto
        {
            Title = "Invalid Time Event",
            Description = "Start time is later than end time.",
            CategoryId = 1,
            EventDate = DateTime.UtcNow.AddDays(5),
            StartTime = new TimeSpan(17, 0, 0),
            EndTime = new TimeSpan(10, 0, 0), // Earlier!
            Venue = "Hall D",
            MaxCapacity = 50,
            RegistrationDeadline = DateTime.UtcNow.AddDays(4)
        };

        // Act & Assert
        var ex = await Assert.ThrowsAsync<BadRequestException>(() => _service.CreateEventAsync(request, _testOrganiserId));
        Assert.Contains("Start time must be earlier than end time", ex.Message);
    }

    [Fact]
    public async Task PublishEventAsync_DraftEvent_ChangesStatusToPublished()
    {
        // Arrange
        var draftEvent = new Event
        {
            Title = "Draft To Publish",
            Description = "Desc",
            CategoryId = 1,
            EventDate = DateTime.UtcNow.AddDays(15),
            StartTime = new TimeSpan(9, 0, 0),
            EndTime = new TimeSpan(17, 0, 0),
            Venue = "Main Campus",
            OrganiserId = _testOrganiserId,
            MaxCapacity = 75,
            RegistrationDeadline = DateTime.UtcNow.AddDays(12),
            Status = EventStatus.Draft,
            CreatedAt = DateTime.UtcNow
        };
        _dbContext.Events.Add(draftEvent);
        await _dbContext.SaveChangesAsync();

        // Act
        var published = await _service.PublishEventAsync(draftEvent.Id, _testOrganiserId, isSuperAdmin: false);

        // Assert
        Assert.Equal(EventStatus.Published, published.Status);
    }

    [Fact]
    public async Task PublishEventAsync_AlreadyPublishedEvent_ThrowsBadRequestException()
    {
        // Arrange
        var publishedEvent = new Event
        {
            Title = "Already Published",
            Description = "Desc",
            CategoryId = 1,
            EventDate = DateTime.UtcNow.AddDays(15),
            StartTime = new TimeSpan(9, 0, 0),
            EndTime = new TimeSpan(17, 0, 0),
            Venue = "Main Campus",
            OrganiserId = _testOrganiserId,
            MaxCapacity = 75,
            RegistrationDeadline = DateTime.UtcNow.AddDays(12),
            Status = EventStatus.Published,
            CreatedAt = DateTime.UtcNow
        };
        _dbContext.Events.Add(publishedEvent);
        await _dbContext.SaveChangesAsync();

        // Act & Assert
        var ex = await Assert.ThrowsAsync<BadRequestException>(() =>
            _service.PublishEventAsync(publishedEvent.Id, _testOrganiserId, isSuperAdmin: false));
        Assert.Contains("already published", ex.Message);
    }

    [Fact]
    public async Task UpdateEventAsync_NonOwnerNonAdmin_ThrowsForbiddenException()
    {
        // Arrange
        var testEvent = new Event
        {
            Title = "Original Event",
            Description = "Desc",
            CategoryId = 1,
            EventDate = DateTime.UtcNow.AddDays(20),
            StartTime = new TimeSpan(9, 0, 0),
            EndTime = new TimeSpan(17, 0, 0),
            Venue = "Room 101",
            OrganiserId = _testOrganiserId,
            MaxCapacity = 50,
            RegistrationDeadline = DateTime.UtcNow.AddDays(15),
            Status = EventStatus.Draft,
            CreatedAt = DateTime.UtcNow
        };
        _dbContext.Events.Add(testEvent);
        await _dbContext.SaveChangesAsync();

        var updateDto = new UpdateEventDto
        {
            Title = "Attempted Hack Title",
            Description = "Desc",
            CategoryId = 1,
            EventDate = DateTime.UtcNow.AddDays(20),
            StartTime = new TimeSpan(9, 0, 0),
            EndTime = new TimeSpan(17, 0, 0),
            Venue = "Room 101",
            MaxCapacity = 50,
            RegistrationDeadline = DateTime.UtcNow.AddDays(15),
            Status = EventStatus.Draft
        };

        // Act & Assert: User 'attacker-999' is neither owner nor SuperAdmin
        await Assert.ThrowsAsync<ForbiddenException>(() =>
            _service.UpdateEventAsync(testEvent.Id, updateDto, currentUserId: "attacker-999", isSuperAdmin: false));
    }
}
