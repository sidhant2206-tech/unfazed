import { BrowserRouter, Routes, Route } from 'react-router-dom';
import AuthForm from './components/common/AuthForm';
import Dashboard from './pages/therapist/Dashboard';
import Schedule from './pages/therapist/Schedule';
import Clients from './pages/therapist/Clients';
import ClientProfile from './pages/therapist/ClientProfile';
import BookingPage from './pages/client/BookingPage';
import ClientPortal from './pages/client/ClientPortal';
import Exceptions from './components/scheduling/Exceptions';
import Analytics from './pages/therapist/Analytics';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<AuthForm key="login" />} />
        <Route path="/register" element={<AuthForm key="register" isRegister />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/schedule" element={<><Schedule /><Exceptions /></>} />
        <Route path="/clients" element={<Clients />} />
        <Route path="/clients/:id" element={<ClientProfile />} />
        <Route path="/portal" element={<ClientPortal />} />
        <Route path="/:slug" element={<BookingPage />} />
        <Route path="*" element={<AuthForm key="login" />} />
        <Route path="/analytics" element={<Analytics />} />
      </Routes>
    </BrowserRouter>
  );
}