using EventManagement.Domain.Entities;
using EventManagement.Domain.Enums;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace EventManagement.Infrastructure.Data;

public static class ApplicationDbContextSeed
{
    public const string RoleSuperAdmin = "SuperAdmin";
    public const string RoleEventOrganiser = "EventOrganiser";
    public const string RoleParticipant = "Participant";

    public static async Task SeedAsync(
        ApplicationDbContext context,
        UserManager<ApplicationUser> userManager,
        RoleManager<IdentityRole> roleManager,
        ILogger logger)
    {
        try
        {
            // 1. Seed Roles
            string[] roles = [RoleSuperAdmin, RoleEventOrganiser, RoleParticipant];
            foreach (var role in roles)
            {
                if (!await roleManager.RoleExistsAsync(role))
                {
                    await roleManager.CreateAsync(new IdentityRole(role));
                    logger.LogInformation("Seeded role: {Role}", role);
                }
            }

            // 2. Seed Event Categories
            if (!await context.EventCategories.AnyAsync())
            {
                var categories = new List<EventCategory>
                {
                    new() { Name = "Technical Conference", Description = "Enterprise tech summits, keynote panels, and architecture showcases", IsActive = true },
                    new() { Name = "Internal Training", Description = "Upskilling cohorts, corporate certifications, and internal bootcamps", IsActive = true },
                    new() { Name = "Hands-on Workshop", Description = "Interactive coding labs, cloud sandboxes, and deep dive sessions", IsActive = true },
                    new() { Name = "Global Webinar", Description = "Virtual expert sessions, live Q&A, and technical knowledge transfer", IsActive = true },
                    new() { Name = "Hackathon", Description = "24-48 hour innovation sprints, problem-solving, and prototyping", IsActive = true },
                    new() { Name = "Cultural Event", Description = "Annual company gatherings, team-building socials, and award ceremonies", IsActive = true }
                };

                await context.EventCategories.AddRangeAsync(categories);
                await context.SaveChangesAsync();
                logger.LogInformation("Seeded {Count} event categories", categories.Count);
            }
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "An error occurred while seeding the database");
            throw;
        }
    }
}
