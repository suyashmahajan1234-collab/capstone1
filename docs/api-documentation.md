# API Documentation — Event Management System

## 1. Authentication & User Management Endpoints

All endpoints are prefixed with `/api`. Protected routes require the header:
`Authorization: Bearer <your_jwt_token>`

---

### 1.1 Register User
- **Endpoint**: `POST /api/auth/register`
- **Access**: Public
- **Request Body**:
```json
{
  "fullName": "Alex Rivera",
  "email": "alex.rivera@example.com",
  "password": "Password@123",
  "confirmPassword": "Password@123",
  "role": "Participant"
}
```
- **Validation Rules**:
  - `fullName`: Required, 2-100 characters.
  - `email`: Required, valid email format, must be unique in system.
  - `password`: Min 8 chars, at least 1 uppercase, 1 lowercase, 1 digit, 1 special character.
  - `role`: Optional ("Participant" or "EventOrganiser"). "SuperAdmin" cannot be self-registered.
- **Success Response (200 OK)**:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiration": "2026-12-01T02:30:00Z",
  "userId": "guid-here",
  "fullName": "Alex Rivera",
  "email": "alex.rivera@example.com",
  "role": "Participant"
}
```

---

### 1.2 Login
- **Endpoint**: `POST /api/auth/login`
- **Access**: Public
- **Request Body**:
```json
{
  "email": "admin@xyzevents.com",
  "password": "Admin@123"
}
```
- **Success Response (200 OK)**: Returns JWT bearer token, user ID, and role.
- **Error Response (401 Unauthorized)**: Invalid credentials or account deactivated.

---

### 1.3 Get Current User Profile
- **Endpoint**: `GET /api/auth/profile`
- **Access**: Authenticated (`[Authorize]`)
- **Success Response (200 OK)**:
```json
{
  "id": "guid-here",
  "fullName": "Super Administrator",
  "email": "admin@xyzevents.com",
  "phoneNumber": null,
  "role": "SuperAdmin",
  "createdAt": "2026-11-30T17:47:00Z",
  "isActive": true,
  "totalBookings": 0,
  "totalEventsOrganised": 0
}
```

---

### 1.4 Update Profile
- **Endpoint**: `PUT /api/auth/profile`
- **Access**: Authenticated (`[Authorize]`)
- **Request Body**:
```json
{
  "fullName": "Alexander Rivera",
  "phoneNumber": "+91 9876543210"
}
```

---

### 1.5 Change Password
- **Endpoint**: `POST /api/auth/change-password`
- **Access**: Authenticated (`[Authorize]`)
- **Request Body**:
```json
{
  "currentPassword": "Password@123",
  "newPassword": "NewStrong@Password456",
  "confirmNewPassword": "NewStrong@Password456"
}
```

---

### 1.6 User Management (SuperAdmin Only)
- **`GET /api/users`**: List all users with role, registration date, and status.
- **`GET /api/users/{id}`**: Retrieve detailed user record.
- **`PUT /api/users/{id}/role`**:
  - Request: `{"role": "EventOrganiser"}`
- **`PUT /api/users/{id}/status`**:
  - Request: `{"isActive": false}` (Prevented for SuperAdmin account).

## 2. Event Category Management Endpoints

- **`GET /api/categories?includeInactive=false`** (Public): List all active categories with event counts.
- **`GET /api/categories/{id}`** (Public): Retrieve single category by ID.
- **`POST /api/categories`** (`[Authorize(Roles = "SuperAdmin,EventOrganiser")]`): Create a new event category.
- **`PUT /api/categories/{id}`** (`[Authorize(Roles = "SuperAdmin,EventOrganiser")]`): Update category name or description.
- **`DELETE /api/categories/{id}`** (`[Authorize(Roles = "SuperAdmin")]`): Delete category (blocked if events exist).

---

## 3. Event Management Endpoints

### 3.1 Get Events (Search, Filter, Paging)
- **Endpoint**: `GET /api/events`
- **Access**: Public (Unauthenticated requests automatically filter to `Status = Published`)
- **Query Parameters**:
  - `searchTerm`: Keyword matching Title, Description, or Venue.
  - `categoryId`: Integer category filter.
  - `status`: Filter by status (`Draft`, `Published`, `Cancelled`, `Completed`).
  - `upcomingOnly`: Boolean (defaults to true for participants).
  - `fromDate`, `toDate`: Date range filters.
  - `sortBy`: `date_asc`, `date_desc`, `title_asc`, `capacity_desc`.
  - `pageNumber`: Default `1`.
  - `pageSize`: Default `10`.

### 3.2 Get Event Details
- **Endpoint**: `GET /api/events/{id}`
- **Access**: Public
- **Returns**: Full details including available seats, waitlist count, organiser info.

### 3.3 Create Event
- **Endpoint**: `POST /api/events`
- **Access**: `[Authorize(Roles = "EventOrganiser,SuperAdmin")]`
- **Behavior**: Created in `Draft` status. Validates date, times, and registration deadline.

### 3.4 Update Event
- **Endpoint**: `PUT /api/events/{id}`
- **Access**: `[Authorize(Roles = "EventOrganiser,SuperAdmin")]` (Creator or SuperAdmin only).

### 3.5 Publish Event
- **Endpoint**: `POST /api/events/{id}/publish`
- **Access**: `[Authorize(Roles = "EventOrganiser,SuperAdmin")]`
- **Behavior**: Transitions event from `Draft` to `Published`. Ensures date/deadline are in the future.

### 3.6 Unpublish Event
- **Endpoint**: `POST /api/events/{id}/unpublish`
- **Access**: `[Authorize(Roles = "EventOrganiser,SuperAdmin")]`
- **Behavior**: Transitions back to `Draft`. Blocked if confirmed registrations exist.

### 3.7 Cancel Event
- **Endpoint**: `POST /api/events/{id}/cancel`
- **Access**: `[Authorize(Roles = "EventOrganiser,SuperAdmin")]`
- **Payload**: `{"reason": "Venue renovation"}`
- **Behavior**: Marks event `Cancelled`, cancels all active bookings/waitlists, and dispatches in-app notifications to all registered participants.

## 4. Booking Management & Waitlist Endpoints

### 4.1 Book Event
- **Endpoint**: `POST /api/bookings`
- **Access**: `[Authorize]`
- **Request Body**:
```json
{
  "eventId": 1
}
```
- **Responses**:
  - `201 Created`: Confirmed seat if `CurrentRegistrationCount < MaxCapacity`, or `Waitlisted` with `waitlistPosition` if at capacity.
  - `400 BadRequest`: Event not published, deadline passed, event already occurred, or duplicate registration detected.

### 4.2 Get My Bookings
- **Endpoint**: `GET /api/bookings/my-bookings`
- **Access**: `[Authorize]`
- **Returns**: Array of user registrations including event details, status (`Confirmed`, `Waitlisted`, `Cancelled`), waitlist position, and attendance.

### 4.3 Get Event Bookings (Attendees List)
- **Endpoint**: `GET /api/bookings/event/{eventId}`
- **Access**: `[Authorize(Roles = "EventOrganiser,SuperAdmin")]`
- **Returns**: Full roster of registered and waitlisted participants for the event.

### 4.4 Cancel Booking
- **Endpoint**: `POST /api/bookings/{id}/cancel`
- **Access**: `[Authorize]` (Participant or Organiser/Admin)
- **Payload**: `{"reason": "Personal conflict"}`
- **Behavior**:
  - Sets booking status to `Cancelled`.
  - Dispatches cancellation notification.
  - If a confirmed seat is freed, **automatically promotes** the first waitlisted candidate (`WaitlistPosition = 1`) to `Confirmed`, sends them an alert, and re-sequences remaining positions.

### 4.5 Update Attendance
- **Endpoint**: `PUT /api/bookings/{id}/attendance`
- **Access**: `[Authorize(Roles = "EventOrganiser,SuperAdmin")]`
- **Payload**: `{"attended": true}`
- **Behavior**: Marks participant present or absent.

## 5. Notification System Endpoints

- **`GET /api/notifications`** (`[Authorize]`): Fetch current user's alerts (max 50, newest first).
- **`GET /api/notifications/unread-count`** (`[Authorize]`): Get count of unread alerts for the navbar bell icon.
- **`PUT /api/notifications/{id}/read`** (`[Authorize]`): Mark individual notification as read.
- **`PUT /api/notifications/read-all`** (`[Authorize]`): Mark all user notifications as read.

---

## 6. Dashboard & Reporting Endpoints

### 6.1 Dashboards
- **`GET /api/dashboard/admin`** (`[Authorize(Roles = "SuperAdmin")]`): System totals (users by role, events by status, bookings by status, overall capacity utilization percentage, and recent events).
- **`GET /api/dashboard/organiser`** (`[Authorize(Roles = "EventOrganiser,SuperAdmin")]`): Metrics for events created by the caller (active registrations, available seats, waitlist counts, and average attendance rate).
- **`GET /api/dashboard/participant`** (`[Authorize]`): Personal metrics (upcoming confirmed events, total bookings, waitlisted events, cancelled events, and recent activity).

### 6.2 Reports
- **`GET /api/reports/system`** (`[Authorize(Roles = "SuperAdmin")]`): Enterprise-wide breakdown of every event's capacity, confirmed count, waitlist count, cancelled count, attended count, attendance rate percentage, and capacity utilization percentage.
- **`GET /api/reports/organiser`** (`[Authorize(Roles = "EventOrganiser,SuperAdmin")]`): Event reports for caller's events.
- **`GET /api/reports/event/{eventId}`** (`[Authorize(Roles = "EventOrganiser,SuperAdmin")]`): Detailed performance report for a single event.
