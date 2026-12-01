# Database Design & Entity Relationship (ER) Documentation

## 1. Overview
The database is built on **Microsoft SQL Server** with **Entity Framework Core 8.0 Code-First**. It features strict referential integrity, unique constraints, performance indexes, and optimistic concurrency tokens to prevent overbooking under high traffic.

## 2. Mermaid Entity Relationship Diagram

```mermaid
erDiagram
    Users ||--o{ Events : "organises"
    Users ||--o{ Bookings : "registers"
    Users ||--o{ Notifications : "receives"
    Users }o--o{ Roles : "has"

    EventCategories ||--o{ Events : "categorises"
    Events ||--o{ Bookings : "contains"
    Events ||--o{ Notifications : "triggers"

    Users {
        string Id PK
        string FullName
        string Email UK
        string UserName
        string PasswordHash
        datetime CreatedAt
        boolean IsActive
    }

    Roles {
        string Id PK
        string Name UK
    }

    EventCategories {
        int Id PK
        string Name UK
        string Description
        boolean IsActive
        datetime CreatedAt
    }

    Events {
        int Id PK
        string Title
        string Description
        int CategoryId FK
        string OrganiserId FK
        datetime EventDate
        time StartTime
        time EndTime
        string Venue
        string ImageUrl
        int MaxCapacity
        datetime RegistrationDeadline
        int CurrentRegistrationCount
        int Status
        byte[] RowVersion "Concurrency Token"
        datetime CreatedAt
    }

    Bookings {
        int Id PK
        int EventId FK
        string UserId FK
        datetime BookingDate
        int Status "1=Confirmed, 2=Waitlisted, 3=Cancelled"
        int WaitlistPosition
        string CancellationReason
        boolean Attended
        datetime CreatedAt
    }

    Notifications {
        int Id PK
        string UserId FK
        int EventId FK
        string Title
        string Message
        int Type "Enum: Booking, Waitlist, Cancellation"
        boolean IsRead
        datetime CreatedAt
    }
```

## 3. Critical Relational & Concurrency Constraints

1. **Duplicate Booking Prevention**:
   - Filtered index on `Bookings(EventId, UserId, Status)` prevents a user from having multiple active (Confirmed or Waitlisted) registrations for the same event.
2. **Concurrency Safe Seat Allocation**:
   - `Events.RowVersion` provides optimistic locking (`byte[]`). When multiple concurrent bookings arrive, EF Core will detect if another transaction modified the seat count, preventing overbooking beyond `MaxCapacity`.
3. **Automatic Waitlist Management**:
   - If `CurrentRegistrationCount >= MaxCapacity`, the booking status is set to `Waitlisted` and assigned the next sequential `WaitlistPosition`.
   - On cancellation of a confirmed seat, the booking engine promotes the waitlisted participant with position `1` to `Confirmed` and adjusts remaining positions automatically.
