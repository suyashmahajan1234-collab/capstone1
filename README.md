# XYZ Events — Full-Stack Event Management System (.NET 8 & React)

> **Wipro COE .NET Full Stack Capstone Project**  
> An enterprise-grade, clean-architecture event registration and capacity management web application developed for **XYZ Events Pvt. Ltd.**

---

## 1. Project Overview & Business Problem

XYZ Events Pvt. Ltd. hosts technical conferences, internal training programs, workshops, webinars, hackathons, and corporate cultural gatherings. Historically, event operations were handled via spreadsheets and emails, causing:
1. **Duplicate Registrations**: No centralized active booking check.
2. **Overbooking / Race Conditions**: Concurrent users booking simultaneously exceeded venue seating limits.
3. **No Automatic Waitlist**: When attendees cancelled, open seats were lost or manually reallocated.
4. **Lack of Access Control**: Spreadsheets lacked role-based security.
5. **Slow Reporting**: Attendance and capacity metrics required days of manual collation.

### The Centralized Solution
- **Backend**: ASP.NET Core 10 Web API utilizing **Clean Architecture**, EF Core 10, ASP.NET Core Identity, JWT authentication with role claims, and optimistic concurrency tokens (`RowVersion`).
- **Frontend**: Single-Page Application (SPA) built with **React 18, TypeScript, Vite, and Tailwind CSS**, featuring role-based route guards and live dashboard widgets.
- **Database**: Relational design on **Microsoft SQL Server** with code-first migrations and seed data.

---

## 2. Technology Stack

### Frontend
- **Framework**: React 18 with TypeScript
- **Tooling**: Vite (fast HMR and bundling)
- **Styling**: Tailwind CSS
- **Routing**: React Router DOM (Role-guarded routes)
- **HTTP Client**: Axios (configured with JWT request interceptors and 401 response handling)
- **Icons**: Lucide React

### Backend
- **Framework**: ASP.NET Core 10.0 Web API
- **Language**: C# 14
- **Architecture**: Clean Architecture (Domain, Application, Infrastructure, API)
- **Data Access**: Entity Framework Core 10.0 (Code-First)
- **Security & Identity**: ASP.NET Core Identity with PBKDF2 password hashing & HMAC-SHA256 JWT tokens
- **Documentation**: Swagger / OpenAPI with JWT Bearer support
- **Testing**: xUnit with Moq and EF Core InMemory

### Database
- **Engine**: Microsoft SQL Server
- **ORM**: Entity Framework Core with Code-First Migrations

---

## 3. User Roles & Evaluation Demo Logins

The application comes pre-seeded with 3 roles and demo accounts:

| Role | Email | Password | Permissions |
|:---|:---|:---|:---|
| **Super Admin** | `admin@xyzevents.com` | `Admin@123` | System metrics, user role assignment, account activation, system-wide reports, event oversight |
| **Event Organiser** | `organiser@xyzevents.com` | `Organiser@123` | Create, edit, publish, unpublish, and cancel events, track bookings, mark attendance, analytics |
| **Participant** | `participant@xyzevents.com` | `Participant@123` | Browse catalog, register, join waitlists, cancel bookings, view in-app alerts, profile management |

*(Note: On the login page, you can click any of the "Capstone Evaluator Demo Logins" buttons for instant credential auto-fill!)*

---

## 4. System Architecture

```
       ┌─────────────────────────────────────────────────────────┐
       │                Presentation (API Layer)                 │
       │     REST Controllers • JWT Auth Filters • Swagger       │
       └────────────────────────────┬────────────────────────────┘
                                    │ references
       ┌────────────────────────────▼────────────────────────────┐
       │                  Infrastructure Layer                   │
       │    EF Core DbContext • SQL Server • Identity • Seed     │
       └────────────────────────────┬────────────────────────────┘
                                    │ references
       ┌────────────────────────────▼────────────────────────────┐
       │                    Application Layer                    │
       │     DTOs • Service Interfaces • Business Validation     │
       └────────────────────────────┬────────────────────────────┘
                                    │ references
       ┌────────────────────────────▼────────────────────────────┐
       │                      Domain Layer                       │
       │     Entities • Enums • Concurrency Tokens • BaseEntity  │
       └─────────────────────────────────────────────────────────┘
```

See complete architectural specifications in [docs/architecture.md](file:///Users/suyashanilmahajan/Downloads/event_management_project/docs/architecture.md) and ER diagram in [docs/database-design.md](file:///Users/suyashanilmahajan/Downloads/event_management_project/docs/database-design.md).

---

## 5. How to Run the Project Locally

### 5.1 Prerequisites
- [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0)
- [Node.js v18+](https://nodejs.org/) & npm
- [Microsoft SQL Server](https://www.microsoft.com/sql-server) or Docker

### 5.2 Database Setup (via Docker or LocalDB)
If using Docker, run:
```bash
docker run --platform linux/amd64 -e "ACCEPT_EULA=Y" -e "MSSQL_SA_PASSWORD=Your_Strong_Password123" -p 1433:1433 --name sqlserver -d mcr.microsoft.com/mssql/server:2022-latest
```
Copy `backend/EventManagement.API/appsettings.Development.example.json` to `backend/EventManagement.API/appsettings.Development.json` and configure your local connection string and JWT secret:
```json
"ConnectionStrings": {
  "DefaultConnection": "Server=localhost,1433;Database=XYZ_EventManagementDb;User Id=sa;Password=Your_Strong_Password123;Trusted_Connection=False;MultipleActiveResultSets=true;TrustServerCertificate=True"
}
```

### 5.3 Launch the Backend API
```bash
cd backend
dotnet restore
dotnet build
dotnet run --project EventManagement.API
```
- API will start on: `http://localhost:5196` (or configured port)
- Swagger UI available at: `http://localhost:5196/index.html`

> **Note for macOS local testing without SQL Server/Docker**: If you don't have SQL Server or Docker running yet, set `"UseInMemoryDatabase": true` in `backend/EventManagement.API/appsettings.Development.json` to run with seeded data in memory. Keep it `false` when using Microsoft SQL Server.

### 5.4 Launch the Frontend React App
```bash
cd frontend/event-management-ui
npm install
npm run dev
```
- Web Application opens at: `http://localhost:5173`

---

## 6. Running the Unit Tests

The backend includes a comprehensive **xUnit** test suite verifying authentication, date edge cases, capacity validation, and the automated waitlist promotion engine:

```bash
cd backend
dotnet test EventManagement.Tests/EventManagement.Tests.csproj
```
**Current Test Results**:
- Total Tests: **23**
- Passed: **23**
- Failed: **0**

---

## 7. Key Viva & Technical Interview Questions

### Q1: How does the system handle high-concurrency seat allocation without overbooking?
> **Answer**: The `Event` entity contains a byte array `RowVersion` mapped with `.IsRowVersion()`. Under concurrent booking attempts, EF Core tracks this concurrency token. When multiple requests read 1 seat remaining, the first commit succeeds while the other encounters a `DbUpdateConcurrencyException`. Our retry loop catches this, reloads the fresh entity state, observes that the event is full, and automatically places the second participant on the `Waitlisted` queue at position #1 without exceeding `MaxCapacity`.

### Q2: What happens when a confirmed participant cancels their booking?
> **Answer**: In `BookingService.CancelBookingAsync`, if the booking was `Confirmed`, the service decrements `CurrentRegistrationCount` and immediately queries the waitlist for candidates with `WaitlistPosition = 1`. If found, that participant is automatically promoted to `Confirmed`, their waitlist position is cleared, and an in-app alert (`NotificationType.WaitlistPromoted`) is generated for them. Remaining waitlisted entries are then re-sequenced (1, 2, 3...).

### Q3: Why is Clean Architecture chosen over a standard 3-tier architecture?
> **Answer**: Clean Architecture enforces the **Dependency Inversion Principle**. Business rules and domain entities (`EventManagement.Domain` and `EventManagement.Application`) do not depend on external frameworks, databases, or UI. This makes business logic 100% unit-testable without spinning up real databases or web servers.

---

## 8. Author & Capstone Credits
- **Project**: Wipro COE .NET Full Stack Capstone Evaluation
- **Organization**: XYZ Events Pvt. Ltd.
- **Architectural Style**: Clean Architecture (.NET 8 + React 18 TypeScript)
