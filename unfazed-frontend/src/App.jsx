import { BrowserRouter, Routes, Route } from 'react-router-dom';
import AuthForm from './components/common/AuthForm';
import Dashboard from './pages/therapist/Dashboard';
import Schedule from './pages/therapist/Schedule';
import BookingPage from './pages/client/BookingPage';
import Exceptions from './components/scheduling/Exceptions';
import Clients from './pages/therapist/Clients';
import ClientProfile from './pages/therapist/ClientProfile';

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
        <Route path="/:slug" element={<BookingPage />} />
        <Route path="*" element={<AuthForm key="login" />} />
      </Routes>
    </BrowserRouter>
  );
}