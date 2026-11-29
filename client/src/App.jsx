import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from 'react-router-dom';

import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';

import Home from './pages/Home';
import CitizenRequestForm from './pages/CitizenRequestForm';
import CoordinatorDashboard from './pages/CoordinatorDashboard';
import RequestDetails from './pages/RequestDetails';
import SignIn from './pages/SignIn';
import VolunteerRegister from './pages/VolunteerRegister';
import CitizenDashboard from './pages/CitizenDashboard';
import VolunteerDashboard from './pages/VolunteerDashboard';
import ResourcesManagement from './pages/ResourcesManagement';
import DonorDashboard from './pages/DonorDashboard';

export default function App() {
  return (
    <AuthProvider>

      <BrowserRouter>

        <div className="app-shell">

          <Navbar />

          <div style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column'
          }}>

            <Routes>

              <Route path="/" element={<Home />} />

              <Route
                path="/sign-in"
                element={<SignIn />}
              />

              <Route
                path="/register"
                element={<VolunteerRegister />}
              />

              <Route
                path="/volunteer-register"
                element={<VolunteerRegister />}
              />

              <Route
                path="/request"
                element={
                  <ProtectedRoute roles={['Victim']}>
                    <CitizenRequestForm />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/citizen-dashboard"
                element={
                  <ProtectedRoute roles={['Victim']}>
                    <CitizenDashboard />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute roles={['Admin']}>
                    <CoordinatorDashboard />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/resources"
                element={
                  <ProtectedRoute roles={['Admin']}>
                    <ResourcesManagement />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/volunteer-dashboard"
                element={
                  <ProtectedRoute roles={['Volunteer']}>
                    <VolunteerDashboard />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/donor-dashboard"
                element={
                  <ProtectedRoute roles={['Donor']}>
                    <DonorDashboard />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/request/:id"
                element={
                  <ProtectedRoute roles={['Admin', 'Victim']}>
                    <RequestDetails />
                  </ProtectedRoute>
                }
              />

              <Route
                path="*"
                element={<Navigate to="/" replace />}
              />

            </Routes>

          </div>

        </div>

      </BrowserRouter>

    </AuthProvider>
  );
}