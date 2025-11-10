import { Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { CalendarPage } from './pages/CalendarPage';
import { ReservationFormPage } from './pages/ReservationFormPage';
import { DashboardPage } from './pages/DashboardPage';
import { CustomersPage } from './pages/CustomersPage';
import { TablesPage } from './pages/TablesPage';
import { LoginPage } from './pages/LoginPage';
import { RequireAuth } from './hooks/authProvider';

const App = () => (
  <Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route
      element={
        <RequireAuth>
          <AppLayout />
        </RequireAuth>
      }
    >
      <Route index element={<CalendarPage />} />
      <Route path="reservar" element={<ReservationFormPage />} />
      <Route path="dashboard" element={<DashboardPage />} />
      <Route path="clientes" element={<CustomersPage />} />
      <Route path="mesas" element={<TablesPage />} />
    </Route>
    <Route path="*" element={<Navigate to="/" />} />
  </Routes>
);

export default App;
