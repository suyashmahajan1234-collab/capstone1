# Architecture Documentation — Event Management System

## 1. Architectural Style: Clean Architecture (Onion Pattern)

The backend follows the principles of **Clean Architecture** (Robert C. Martin), enforcing the Dependency Inversion Principle. Dependencies flow strictly inward toward the domain entities.

```
       +---------------------------------------------+
       |           Presentation Layer (API)          |
       |  - Controllers, Middleware, Filters, Swagger|
       +---------------------------------------------+
                              |
                              v
       +---------------------------------------------+
       |             Infrastructure Layer            |
       |  - EF Core DbContext, Migrations, Identity  |
       |  - SQL Server Persistence, Repositories     |
       +---------------------------------------------+
                              |
                              v
       +---------------------------------------------+
       |              Application Layer              |
       |  - DTOs, Service Interfaces, Business Rules |
       |  - Validation, AutoMapper / Mapping logic   |
       +---------------------------------------------+
                              |
                              v
       +---------------------------------------------+
       |                Domain Layer                 |
       |  - Enterprise Entities, Enums, Constants    |
       |  - Concurrency Tokens, Core Business Domain |
       +---------------------------------------------+
```

### Layer Responsibilities

1. **Domain Layer (`EventManagement.Domain`)**:
   - Zero external dependencies.
   - Contains core business entities (`Event`, `Booking`, `EventCategory`, `Notification`, `ApplicationUser`).
   - Domain enums (`EventStatus`, `BookingStatus`, `NotificationType`).
   - Base entities and concurrency mechanisms (`RowVersion`).

2. **Application Layer (`EventManagement.Application`)**:
   - Defines the business use cases.
   - Contains DTOs (Data Transfer Objects), Service interfaces (`IEventService`, `IBookingService`, `IAuthService`, `INotificationService`, `IReportService`).
   - Custom business exceptions and validation rules.

3. **Infrastructure Layer (`EventManagement.Infrastructure`)**:
   - Implements data persistence and external integrations.
   - Houses `ApplicationDbContext`, Fluent API entity configurations, EF Core migrations, and `ApplicationDbContextSeed`.
   - Manages ASP.NET Core Identity integration with SQL Server.

4. **API Layer (`EventManagement.API`)**:
   - The entry point for HTTP requests.
   - Houses RESTful controllers, JWT Bearer configuration, CORS policies, Exception middleware, and Swagger/OpenAPI documentation.

5. **Client Presentation (`frontend/event-management-ui`)**:
   - Single Page Application built with React 18, TypeScript, and Vite.
   - Styled with Tailwind CSS.
   - Communicates with the backend using Axios with JWT token interceptors.
   - Role-based routing guarding SuperAdmin, EventOrganiser, and Participant dashboards.
