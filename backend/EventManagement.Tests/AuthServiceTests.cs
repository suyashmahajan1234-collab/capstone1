using EventManagement.Application.Common.Exceptions;
using EventManagement.Application.DTOs.Auth;
using EventManagement.Domain.Entities;
using EventManagement.Infrastructure.Data;
using EventManagement.Infrastructure.Services;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using Moq;
using Xunit;

namespace EventManagement.Tests;

public class AuthServiceTests
{
    private readonly Mock<UserManager<ApplicationUser>> _mockUserManager;
    private readonly Mock<RoleManager<IdentityRole>> _mockRoleManager;
    private readonly IConfiguration _configuration;
    private readonly ApplicationDbContext _dbContext;

    public AuthServiceTests()
    {
        var userStore = new Mock<IUserStore<ApplicationUser>>();
        _mockUserManager = new Mock<UserManager<ApplicationUser>>(
            userStore.Object, null!, null!, null!, null!, null!, null!, null!, null!);

        var roleStore = new Mock<IRoleStore<IdentityRole>>();
        _mockRoleManager = new Mock<RoleManager<IdentityRole>>(
            roleStore.Object, null!, null!, null!, null!);

        var inMemoryConfig = new Dictionary<string, string>
        {
            { "JwtSettings:Secret", "ThisIsASecretKeyForTestingPurposeOnly_1234567890!@#" },
            { "JwtSettings:Issuer", "TestIssuer" },
            { "JwtSettings:Audience", "TestAudience" },
            { "JwtSettings:ExpiryInMinutes", "60" }
        };
        _configuration = new ConfigurationBuilder().AddInMemoryCollection(inMemoryConfig!).Build();

        var dbOptions = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;
        _dbContext = new ApplicationDbContext(dbOptions);
    }

    [Fact]
    public async Task RegisterAsync_ValidParticipant_ReturnsAuthResponseWithToken()
    {
        // Arrange
        var request = new RegisterRequestDto
        {
            FullName = "John Doe",
            Email = "john@example.com",
            Password = "Password@123",
            ConfirmPassword = "Password@123",
            Role = "Participant"
        };

        _mockUserManager.Setup(m => m.FindByEmailAsync(request.Email))
            .ReturnsAsync((ApplicationUser?)null);

        _mockRoleManager.Setup(m => m.RoleExistsAsync("Participant"))
            .ReturnsAsync(true);

        _mockUserManager.Setup(m => m.CreateAsync(It.IsAny<ApplicationUser>(), request.Password))
            .ReturnsAsync(IdentityResult.Success);

        _mockUserManager.Setup(m => m.AddToRoleAsync(It.IsAny<ApplicationUser>(), "Participant"))
            .ReturnsAsync(IdentityResult.Success);

        var service = new AuthService(_mockUserManager.Object, _mockRoleManager.Object, _configuration, _dbContext);

        // Act
        var result = await service.RegisterAsync(request);

        // Assert
        Assert.NotNull(result);
        Assert.False(string.IsNullOrEmpty(result.Token));
        Assert.Equal("Participant", result.Role);
        Assert.Equal(request.Email, result.Email);
    }

    [Fact]
    public async Task RegisterAsync_DuplicateEmail_ThrowsBadRequestException()
    {
        // Arrange
        var request = new RegisterRequestDto
        {
            FullName = "Jane Doe",
            Email = "jane@example.com",
            Password = "Password@123",
            ConfirmPassword = "Password@123"
        };

        _mockUserManager.Setup(m => m.FindByEmailAsync(request.Email))
            .ReturnsAsync(new ApplicationUser { Email = request.Email });

        var service = new AuthService(_mockUserManager.Object, _mockRoleManager.Object, _configuration, _dbContext);

        // Act & Assert
        var ex = await Assert.ThrowsAsync<BadRequestException>(() => service.RegisterAsync(request));
        Assert.Contains("already exists", ex.Message);
    }

    [Fact]
    public async Task RegisterAsync_SelfRegisterSuperAdmin_ThrowsBadRequestException()
    {
        // Arrange
        var request = new RegisterRequestDto
        {
            FullName = "Hacker",
            Email = "hacker@example.com",
            Password = "Password@123",
            ConfirmPassword = "Password@123",
            Role = "SuperAdmin"
        };

        _mockUserManager.Setup(m => m.FindByEmailAsync(request.Email))
            .ReturnsAsync((ApplicationUser?)null);

        var service = new AuthService(_mockUserManager.Object, _mockRoleManager.Object, _configuration, _dbContext);

        // Act & Assert
        var ex = await Assert.ThrowsAsync<BadRequestException>(() => service.RegisterAsync(request));
        Assert.Contains("SuperAdmin is not permitted", ex.Message);
    }

    [Fact]
    public async Task LoginAsync_InvalidPassword_ThrowsUnauthorizedException()
    {
        // Arrange
        var request = new LoginRequestDto
        {
            Email = "user@example.com",
            Password = "WrongPassword"
        };

        var user = new ApplicationUser { Email = request.Email, IsActive = true };
        _mockUserManager.Setup(m => m.FindByEmailAsync(request.Email)).ReturnsAsync(user);
        _mockUserManager.Setup(m => m.CheckPasswordAsync(user, request.Password)).ReturnsAsync(false);

        var service = new AuthService(_mockUserManager.Object, _mockRoleManager.Object, _configuration, _dbContext);

        // Act & Assert
        await Assert.ThrowsAsync<UnauthorizedException>(() => service.LoginAsync(request));
    }

    [Fact]
    public async Task LoginAsync_DeactivatedAccount_ThrowsUnauthorizedException()
    {
        // Arrange
        var request = new LoginRequestDto
        {
            Email = "inactive@example.com",
            Password = "Password@123"
        };

        var user = new ApplicationUser { Email = request.Email, IsActive = false };
        _mockUserManager.Setup(m => m.FindByEmailAsync(request.Email)).ReturnsAsync(user);

        var service = new AuthService(_mockUserManager.Object, _mockRoleManager.Object, _configuration, _dbContext);

        // Act & Assert
        var ex = await Assert.ThrowsAsync<UnauthorizedException>(() => service.LoginAsync(request));
        Assert.Contains("deactivated", ex.Message);
    }

    [Fact]
    public async Task LoginAsync_ValidCredentials_ReturnsTokenAndRole()
    {
        // Arrange
        var request = new LoginRequestDto
        {
            Email = "active@example.com",
            Password = "Password@123"
        };

        var user = new ApplicationUser { Id = "user-123", Email = request.Email, FullName = "Active User", IsActive = true };
        _mockUserManager.Setup(m => m.FindByEmailAsync(request.Email)).ReturnsAsync(user);
        _mockUserManager.Setup(m => m.CheckPasswordAsync(user, request.Password)).ReturnsAsync(true);
        _mockUserManager.Setup(m => m.GetRolesAsync(user)).ReturnsAsync(new List<string> { "EventOrganiser" });

        var service = new AuthService(_mockUserManager.Object, _mockRoleManager.Object, _configuration, _dbContext);

        // Act
        var result = await service.LoginAsync(request);

        // Assert
        Assert.NotNull(result);
        Assert.Equal("EventOrganiser", result.Role);
        Assert.False(string.IsNullOrEmpty(result.Token));
        Assert.Equal("user-123", result.UserId);
    }

    [Fact]
    public async Task SeedAsync_DoesNotCreateDemoUsers_SeedsOnlyRolesAndCategories()
    {
        // Arrange
        _mockRoleManager.Setup(r => r.RoleExistsAsync(It.IsAny<string>())).ReturnsAsync(false);
        _mockRoleManager.Setup(r => r.CreateAsync(It.IsAny<IdentityRole>())).ReturnsAsync(IdentityResult.Success);
        var logger = new Mock<ILogger>();

        // Act
        await ApplicationDbContextSeed.SeedAsync(_dbContext, _mockUserManager.Object, _mockRoleManager.Object, logger.Object);

        // Assert: No users or demo accounts are ever created during seeding
        _mockUserManager.Verify(m => m.CreateAsync(It.IsAny<ApplicationUser>(), It.IsAny<string>()), Times.Never);
        _mockRoleManager.Verify(r => r.CreateAsync(It.IsAny<IdentityRole>()), Times.Exactly(3));
        Assert.Equal(6, await _dbContext.EventCategories.CountAsync());
        Assert.Empty(_dbContext.Events);
        Assert.Empty(_dbContext.Bookings);
    }
}
