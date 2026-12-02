using EventManagement.Domain.Entities;
using EventManagement.Infrastructure.Data;
using Microsoft.AspNetCore.Identity;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace EventManagement.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructureServices(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var useInMemory = configuration.GetValue<bool>("UseInMemoryDatabase");
        var connectionString = configuration.GetConnectionString("DefaultConnection")
            ?? "Server=localhost,1433;Database=XYZ_EventManagementDb;User Id=sa;Password=Your_Strong_Password123;Trusted_Connection=False;MultipleActiveResultSets=true;TrustServerCertificate=True";

        // Entity Framework Core DbContext
        if (useInMemory)
        {
            services.AddDbContext<ApplicationDbContext>(options =>
                options.UseInMemoryDatabase("XYZ_EventManagementDb"));
        }
        else
        {
            var sqlBuilder = new SqlConnectionStringBuilder(connectionString);
            if (sqlBuilder.ConnectTimeout < 60)
            {
                sqlBuilder.ConnectTimeout = 60;
            }

            services.AddDbContext<ApplicationDbContext>(options =>
                options.UseSqlServer(sqlBuilder.ConnectionString, b =>
                {
                    b.MigrationsAssembly(typeof(ApplicationDbContext).Assembly.FullName);
                    b.CommandTimeout(60);
                    b.EnableRetryOnFailure(
                        maxRetryCount: 5,
                        maxRetryDelay: TimeSpan.FromSeconds(10),
                        errorNumbersToAdd: null);
                }));
        }

        // ASP.NET Core Identity Configuration
        services.AddIdentity<ApplicationUser, IdentityRole>(options =>
        {
            // Password policy (suitable for enterprise standards)
            options.Password.RequireDigit = true;
            options.Password.RequireLowercase = true;
            options.Password.RequireUppercase = true;
            options.Password.RequireNonAlphanumeric = true;
            options.Password.RequiredLength = 8;

            // User lockout policy
            options.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(5);
            options.Lockout.MaxFailedAccessAttempts = 5;
            options.Lockout.AllowedForNewUsers = true;

            // Unique email requirement
            options.User.RequireUniqueEmail = true;
        })
        .AddEntityFrameworkStores<ApplicationDbContext>()
        .AddDefaultTokenProviders();

        // Application Services Registration
        services.AddScoped<EventManagement.Application.Interfaces.IAuthService, EventManagement.Infrastructure.Services.AuthService>();
        services.AddScoped<EventManagement.Application.Interfaces.IUserService, EventManagement.Infrastructure.Services.UserService>();
        services.AddScoped<EventManagement.Application.Interfaces.ICategoryService, EventManagement.Infrastructure.Services.CategoryService>();
        services.AddScoped<EventManagement.Application.Interfaces.IEventService, EventManagement.Infrastructure.Services.EventService>();
        services.AddScoped<EventManagement.Application.Interfaces.IBookingService, EventManagement.Infrastructure.Services.BookingService>();
        services.AddScoped<EventManagement.Application.Interfaces.INotificationService, EventManagement.Infrastructure.Services.NotificationService>();
        services.AddScoped<EventManagement.Application.Interfaces.IDashboardService, EventManagement.Infrastructure.Services.DashboardService>();
        services.AddScoped<EventManagement.Application.Interfaces.IReportService, EventManagement.Infrastructure.Services.ReportService>();

        return services;
    }
}
