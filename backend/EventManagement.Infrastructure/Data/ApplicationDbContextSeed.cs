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

            // 2. Seed Default Users
            var adminEmail = "admin@xyzevents.com";
            var adminUser = await userManager.FindByEmailAsync(adminEmail);
            if (adminUser == null)
            {
                adminUser = new ApplicationUser
                {
                    UserName = adminEmail,
                    Email = adminEmail,
                    FullName = "Super Administrator",
                    EmailConfirmed = true,
                    CreatedAt = DateTime.UtcNow,
                    IsActive = true
                };
                var result = await userManager.CreateAsync(adminUser, "Admin@123");
                if (result.Succeeded)
                {
                    await userManager.AddToRoleAsync(adminUser, RoleSuperAdmin);
                    logger.LogInformation("Seeded Admin user: {Email}", adminEmail);
                }
            }

            var organiserEmail = "organiser@xyzevents.com";
            var organiserUser = await userManager.FindByEmailAsync(organiserEmail);
            if (organiserUser == null)
            {
                organiserUser = new ApplicationUser
                {
                    UserName = organiserEmail,
                    Email = organiserEmail,
                    FullName = "Sarah Jenkins (Event Lead)",
                    EmailConfirmed = true,
                    CreatedAt = DateTime.UtcNow,
                    IsActive = true
                };
                var result = await userManager.CreateAsync(organiserUser, "Organiser@123");
                if (result.Succeeded)
                {
                    await userManager.AddToRoleAsync(organiserUser, RoleEventOrganiser);
                    logger.LogInformation("Seeded Organiser user: {Email}", organiserEmail);
                }
            }

            var participantEmail = "participant@xyzevents.com";
            var participantUser = await userManager.FindByEmailAsync(participantEmail);
            if (participantUser == null)
            {
                participantUser = new ApplicationUser
                {
                    UserName = participantEmail,
                    Email = participantEmail,
                    FullName = "Alex Rivera (Developer)",
                    EmailConfirmed = true,
                    CreatedAt = DateTime.UtcNow,
                    IsActive = true
                };
                var result = await userManager.CreateAsync(participantUser, "Participant@123");
                if (result.Succeeded)
                {
                    await userManager.AddToRoleAsync(participantUser, RoleParticipant);
                    logger.LogInformation("Seeded Participant user: {Email}", participantEmail);
                }
            }

            // 3. Seed Event Categories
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

            // 4. Seed Events
            if (!await context.Events.AnyAsync() && organiserUser != null)
            {
                var techCategory = await context.EventCategories.FirstAsync(c => c.Name == "Technical Conference");
                var workshopCategory = await context.EventCategories.FirstAsync(c => c.Name == "Hands-on Workshop");
                var hackathonCategory = await context.EventCategories.FirstAsync(c => c.Name == "Hackathon");
                var webinarCategory = await context.EventCategories.FirstAsync(c => c.Name == "Global Webinar");

                var now = DateTime.UtcNow;

                var events = new List<Event>
                {
                    new()
                    {
                        Title = ".NET 8 & Cloud-Native Architecture Summit 2026",
                        Description = "Join industry leaders and cloud architects as we explore high-performance microservices, Clean Architecture patterns, and Azure container deployment for modern enterprise systems.",
                        CategoryId = techCategory.Id,
                        EventDate = now.AddDays(14),
                        StartTime = new TimeSpan(9, 30, 0),
                        EndTime = new TimeSpan(17, 0, 0),
                        Venue = "XYZ Convention Center, Tech Auditorium Hall A, Bangalore",
                        ImageUrl = "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=60",
                        OrganiserId = organiserUser.Id,
                        MaxCapacity = 100,
                        RegistrationDeadline = now.AddDays(12),
                        CurrentRegistrationCount = 1,
                        Status = EventStatus.Published,
                        CreatedAt = now
                    },
                    new()
                    {
                        Title = "Full-Stack React & Micro-Frontends Masterclass",
                        Description = "An intensive interactive workshop covering TypeScript, Tailwind CSS design systems, Vite bundling, and resilient API integration patterns for enterprise single-page applications.",
                        CategoryId = workshopCategory.Id,
                        EventDate = now.AddDays(21),
                        StartTime = new TimeSpan(10, 0, 0),
                        EndTime = new TimeSpan(16, 30, 0),
                        Venue = "XYZ Learning Lab - Room 402, Hybrid / Online",
                        ImageUrl = "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=800&auto=format&fit=crop&q=60",
                        OrganiserId = organiserUser.Id,
                        MaxCapacity = 30,
                        RegistrationDeadline = now.AddDays(18),
                        CurrentRegistrationCount = 0,
                        Status = EventStatus.Published,
                        CreatedAt = now
                    },
                    new()
                    {
                        Title = "Annual AI & Cloud Innovation Hackathon 2026",
                        Description = "36-hour code sprint to build generative AI tools and smart workflow automation engines. Win exciting cash prizes and executive sponsorship for your ideas.",
                        CategoryId = hackathonCategory.Id,
                        EventDate = now.AddDays(30),
                        StartTime = new TimeSpan(8, 0, 0),
                        EndTime = new TimeSpan(20, 0, 0),
                        Venue = "XYZ Innovation Campus - Main Arena, Hyderabad",
                        ImageUrl = "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800&auto=format&fit=crop&q=60",
                        OrganiserId = organiserUser.Id,
                        MaxCapacity = 60,
                        RegistrationDeadline = now.AddDays(25),
                        CurrentRegistrationCount = 0,
                        Status = EventStatus.Published,
                        CreatedAt = now
                    },
                    new()
                    {
                        Title = "Zero-Trust Security & Identity in Modern APIs",
                        Description = "Learn how to secure distributed web services using ASP.NET Core Identity, JWT authentication, role-based authorization, rate limiting, and CORS best practices.",
                        CategoryId = webinarCategory.Id,
                        EventDate = now.AddDays(7),
                        StartTime = new TimeSpan(14, 0, 0),
                        EndTime = new TimeSpan(16, 0, 0),
                        Venue = "Microsoft Teams Live Broadcast (Virtual)",
                        ImageUrl = "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&auto=format&fit=crop&q=60",
                        OrganiserId = organiserUser.Id,
                        MaxCapacity = 200,
                        RegistrationDeadline = now.AddDays(6),
                        CurrentRegistrationCount = 0,
                        Status = EventStatus.Published,
                        CreatedAt = now
                    }
                };

                await context.Events.AddRangeAsync(events);
                await context.SaveChangesAsync();
                logger.LogInformation("Seeded {Count} initial events", events.Count);

                // 5. Seed a Sample Booking for Participant
                if (participantUser != null)
                {
                    var summitEvent = events[0];
                    var sampleBooking = new Booking
                    {
                        EventId = summitEvent.Id,
                        UserId = participantUser.Id,
                        BookingDate = now,
                        Status = BookingStatus.Confirmed,
                        Attended = false,
                        CreatedAt = now
                    };
                    await context.Bookings.AddAsync(sampleBooking);

                    // Seed notification for participant
                    var sampleNotification = new Notification
                    {
                        UserId = participantUser.Id,
                        Title = "Booking Confirmed!",
                        Message = $"You have successfully registered for '{summitEvent.Title}'. Check your dashboard for details.",
                        Type = NotificationType.BookingConfirmed,
                        EventId = summitEvent.Id,
                        IsRead = false,
                        CreatedAt = now
                    };
                    await context.Notifications.AddAsync(sampleNotification);

                    await context.SaveChangesAsync();
                    logger.LogInformation("Seeded initial booking and notification for participant");
                }
            }
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "An error occurred while seeding the database");
            throw;
        }
    }
}
