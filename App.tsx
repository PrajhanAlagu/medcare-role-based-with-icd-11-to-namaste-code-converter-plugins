import React from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

import PublicLayout from './components/PublicLayout';
import DashboardLayout from './components/DashboardLayout';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import LearnerDashboardPage from './pages/LearnerDashboardPage';
import PharmacistDashboardPage from './pages/PharmacistDashboardPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AddCredentialPage from './pages/AddCredentialPage';
import LearnerProfilePage from './pages/LearnerProfilePage';
import VerificationStatusPage from './pages/VerificationStatusPage';
import NSQFPathPage from './pages/NSQFPathPage';
import MedicalCodesPage from './pages/MedicalCodesPage';
import SymptomCheckerPage from './pages/SymptomCheckerPage';
import DoctorDashboardPage from './pages/DoctorDashboardPage';
import SkillSetPage from './pages/SkillSetPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import HelpPage from './pages/HelpPage';
import NotFoundPage from './pages/NotFoundPage';
import ProtectedRoute from './components/ProtectedRoute';
import { UserType } from './types';

const App: React.FC = () => {
  return (
    <ThemeProvider>
    <AuthProvider>
      <HashRouter>
        <Routes>
          {/* Public Routes */}
          <Route element={<PublicLayout />}>
            <Route index element={<LandingPage />} />
            <Route path="login/:userType" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
            <Route path="register/:userType" element={<RegisterPage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="contact" element={<ContactPage />} />
            <Route path="help" element={<HelpPage />} />
          </Route>

          {/* Authenticated Routes */}
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard/learner" element={
              <ProtectedRoute allowedUserType={UserType.Learner}>
                <LearnerDashboardPage />
              </ProtectedRoute>
            } />
            <Route path="/add-credential" element={
              <ProtectedRoute allowedUserType={UserType.Learner}>
                <AddCredentialPage />
              </ProtectedRoute>
            } />
            <Route path="/verification-status" element={
              <ProtectedRoute allowedUserType={UserType.Learner}>
                <VerificationStatusPage />
              </ProtectedRoute>
            } />
            <Route path="/nsqf-path" element={
              <ProtectedRoute allowedUserType={UserType.Learner}>
                <NSQFPathPage />
              </ProtectedRoute>
            } />
            <Route path="/skill-set" element={
              <ProtectedRoute allowedUserType={UserType.Learner}>
                <SkillSetPage />
              </ProtectedRoute>
            } />
            <Route path="/medical-codes" element={
              <ProtectedRoute allowedUserType={UserType.Learner}>
                <MedicalCodesPage />
              </ProtectedRoute>
            } />
            <Route path="/dashboard/pharmacist" element={
              <ProtectedRoute allowedUserType={UserType.Pharmacist}>
                <PharmacistDashboardPage />
              </ProtectedRoute>
            } />
            <Route path="/dashboard/admin" element={
              <ProtectedRoute allowedUserType={UserType.Admin}>
                <AdminDashboardPage />
              </ProtectedRoute>
            } />
            {/* Client routes */}
            <Route path="/dashboard/client" element={
              <ProtectedRoute allowedUserType={UserType.Client}>
                <SymptomCheckerPage />
              </ProtectedRoute>
            } />
            <Route path="/symptom-checker" element={
              <ProtectedRoute allowedUserType={UserType.Client}>
                <SymptomCheckerPage />
              </ProtectedRoute>
            } />
            {/* Doctor routes */}
            <Route path="/dashboard/doctor" element={
              <ProtectedRoute allowedUserType={UserType.Doctor}>
                <DoctorDashboardPage />
              </ProtectedRoute>
            } />
          </Route>

          {/* Not Found Route */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </HashRouter>
    </AuthProvider>
    </ThemeProvider>
  );
};

export default App;