// Enums matching backend
export type EventStatus = 'Draft' | 'Published' | 'Cancelled' | 'Completed';
export type BookingStatus = 'Confirmed' | 'Waitlisted' | 'Cancelled';
export type NotificationType =
  | 'BookingConfirmed'
  | 'BookingCancelled'
  | 'WaitlistJoined'
  | 'WaitlistPromoted'
  | 'EventReminder'
  | 'EventCancelled'
  | 'System';

// Auth Types
export interface User {
  id: string;
  fullName: string;
  email: string;
  phoneNumber?: string;
  role: 'SuperAdmin' | 'EventOrganiser' | 'Participant';
  isActive: boolean;
  createdAt: string;
  totalBookings?: number;
  totalEventsOrganised?: number;
}

export interface AuthResponse {
  token: string;
  expiration: string;
  userId: string;
  fullName: string;
  email: string;
  role: 'SuperAdmin' | 'EventOrganiser' | 'Participant';
}

// Event Types
export interface EventCategory {
  id: number;
  name: string;
  description: string;
  isActive: boolean;
  eventCount?: number;
}

export interface EventItem {
  id: number;
  title: string;
  description: string;
  categoryId: number;
  categoryName: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  venue: string;
  imageUrl?: string;
  organiserId: string;
  organiserName: string;
  maxCapacity: number;
  currentRegistrationCount: number;
  availableSeats: number;
  waitlistCount: number;
  registrationDeadline: string;
  status: EventStatus;
  createdAt: string;
  isRegistrationOpen: boolean;
  isFull?: boolean;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export interface EventFilter {
  searchTerm?: string;
  categoryId?: number;
  status?: EventStatus;
  fromDate?: string;
  toDate?: string;
  organiserId?: string;
  upcomingOnly?: boolean;
  sortBy?: string;
  pageNumber?: number;
  pageSize?: number;
}

// Booking Types
export interface BookingItem {
  id: number;
  eventId: number;
  eventTitle: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  venue: string;
  eventImageUrl?: string;
  userId: string;
  userName: string;
  userEmail: string;
  bookingDate: string;
  status: BookingStatus;
  waitlistPosition?: number;
  cancellationReason?: string;
  attended: boolean;
}

// Notification Types
export interface NotificationItem {
  id: number;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  createdAt: string;
  eventId?: number;
  eventTitle?: string;
}

// Dashboard & Reports Types
export interface AdminDashboardData {
  totalUsers: number;
  totalOrganisers: number;
  totalParticipants: number;
  totalEvents: number;
  upcomingEvents: number;
  cancelledEvents: number;
  completedEvents: number;
  totalBookings: number;
  totalConfirmedBookings: number;
  totalWaitlistedBookings: number;
  totalCancelledBookings: number;
  overallCapacityUtilization: number;
  recentEvents: EventItem[];
}

export interface OrganiserDashboardData {
  totalEventsCreated: number;
  upcomingEvents: number;
  totalRegistrations: number;
  totalAvailableSeats: number;
  totalWaitlistedParticipants: number;
  averageAttendanceRate: number;
  myEvents: EventItem[];
}

export interface ParticipantDashboardData {
  upcomingEventsCount: number;
  totalBookingsCount: number;
  waitlistedCount: number;
  cancelledCount: number;
  upcomingBookings: BookingItem[];
  recentNotifications: NotificationItem[];
}

export interface EventReportItem {
  eventId: number;
  title: string;
  categoryName: string;
  eventDate: string;
  organiserName: string;
  maxCapacity: number;
  confirmedCount: number;
  waitlistCount: number;
  cancelledCount: number;
  attendedCount: number;
  attendanceRate: number;
  capacityUtilization: number;
}
