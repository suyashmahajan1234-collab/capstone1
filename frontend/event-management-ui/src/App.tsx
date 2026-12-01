import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Layout } from './components/layout/Layout';
import { ProtectedRoute } from './components/common/ProtectedRoute';

// Pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { EventListingPage } from './pages/EventListingPage';
import { EventDetailsPage } from './pages/EventDetailsPage';
import { ProfilePage } from './pages/ProfilePage';
import { NotificationsPage } from './pages/NotificationsPage';

// Participant Pages
import { ParticipantDashboard } from './pages/participant/ParticipantDashboard';
import { MyBookingsPage } from './pages/participant/MyBookingsPage';

// Organiser Pages
import { OrganiserDashboard } from './pages/organiser/OrganiserDashboard';
import { EventManagementPage } from './pages/organiser/EventManagementPage';
import { CreateEventPage } from './pages/organiser/CreateEventPage';
import { EditEventPage } from './pages/organiser/EditEventPage';
import { EventAttendeesPage } from './pages/organiser/EventAttendeesPage';

// Admin Pages
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { UserManagementPage } from './pages/admin/UserManagementPage';
import { ReportsPage } from './pages/admin/ReportsPage';

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Layout>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/events" element={<EventListingPage />} />
            <Route path="/events/:id" element={<EventDetailsPage />} />

            {/* Authenticated Common Routes */}
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/notifications"
              element={
                <ProtectedRoute>
                  <NotificationsPage />
                </ProtectedRoute>
              }
            />

            {/* Participant Routes */}
            <Route
              path="/participant"
              element={
                <ProtectedRoute allowedRoles={['Participant', 'EventOrganiser', 'SuperAdmin']}>
                  <ParticipantDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/participant/bookings"
              element={
                <ProtectedRoute allowedRoles={['Participant', 'EventOrganiser', 'SuperAdmin']}>
                  <MyBookingsPage />
                </ProtectedRoute>
              }
            />

            {/* Organiser Routes */}
            <Route
              path="/organiser"
              element={
                <ProtectedRoute allowedRoles={['EventOrganiser', 'SuperAdmin']}>
                  <OrganiserDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/organiser/events"
              element={
                <ProtectedRoute allowedRoles={['EventOrganiser', 'SuperAdmin']}>
                  <EventManagementPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/events/create"
              element={
                <ProtectedRoute allowedRoles={['EventOrganiser', 'SuperAdmin']}>
                  <CreateEventPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/organiser/events/:id/edit"
              element={
                <ProtectedRoute allowedRoles={['EventOrganiser', 'SuperAdmin']}>
                  <EditEventPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/organiser/events/:eventId/attendees"
              element={
                <ProtectedRoute allowedRoles={['EventOrganiser', 'SuperAdmin']}>
                  <EventAttendeesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/reports"
              element={
                <ProtectedRoute allowedRoles={['EventOrganiser', 'SuperAdmin']}>
                  <ReportsPage />
                </ProtectedRoute>
              }
            />

            {/* Super Admin Routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['SuperAdmin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute allowedRoles={['SuperAdmin']}>
                  <UserManagementPage />
                </ProtectedRoute>
              }
            />

            {/* 404 Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
