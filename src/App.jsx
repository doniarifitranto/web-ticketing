import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { AppShell } from './components/AppShell';
import { PlaceholderPage } from './components/PlaceholderPage';
import { RequireAuth, RequireEo } from './components/RouteGuards';
import { VisitorAuthPage } from './pages/VisitorAuthPage';
import { EoLoginPage } from './pages/EoLoginPage';
import { EoDashboardPage } from './pages/EoDashboardPage';
import { EoEventFormPage } from './pages/EoEventFormPage';
import { EoBoothsPage } from './pages/EoBoothsPage';
import { EoMapEditorPage } from './pages/EoMapEditorPage';
import { HomePage } from './pages/HomePage';
import { EventDetailPage } from './pages/EventDetailPage';
import { EventMapPage } from './pages/EventMapPage';
import { TalkCardPage } from './pages/TalkCardPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderStatusPage } from './pages/OrderStatusPage';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/peta" element={<EventMapPage />} />
            <Route path="/event/:eventId" element={<EventDetailPage />} />
            <Route path="/event/:eventId/peta" element={<EventMapPage />} />
            <Route
              path="/event/:eventId/pesan"
              element={
                <RequireAuth>
                  <CheckoutPage />
                </RequireAuth>
              }
            />
            <Route
              path="/pesanan/:orderId"
              element={
                <RequireAuth>
                  <OrderStatusPage />
                </RequireAuth>
              }
            />
            <Route path="/kartu-bicara" element={<TalkCardPage />} />
            <Route
              path="/tiket-saya"
              element={
                <RequireAuth>
                  <PlaceholderPage
                    title="Tiket Saya"
                    description="Daftar tiket dengan kode QR dan short code untuk check-in."
                    taskId="T12 (F09)"
                  />
                </RequireAuth>
              }
            />
            <Route
              path="/bantuan"
              element={
                <PlaceholderPage
                  title="Bantuan"
                  description="Minta bantuan panitia dengan memilih kategori dan lokasi."
                  taskId="T11 (F07)"
                />
              }
            />
            <Route
              path="/pengaturan"
              element={
                <PlaceholderPage
                  title="Pengaturan Tampilan"
                  description="Atur ukuran teks, kontras tinggi, palet warna, dan kurangi animasi."
                  taskId="T14 (F11)"
                />
              }
            />
            <Route path="/masuk" element={<VisitorAuthPage />} />
            <Route path="/eo/masuk" element={<EoLoginPage />} />
            <Route
              path="/eo"
              element={
                <RequireEo>
                  <EoDashboardPage />
                </RequireEo>
              }
            />
            <Route
              path="/eo/event/baru"
              element={
                <RequireEo>
                  <EoEventFormPage />
                </RequireEo>
              }
            />
            <Route
              path="/eo/event/:eventId"
              element={
                <RequireEo>
                  <EoEventFormPage />
                </RequireEo>
              }
            />
            <Route
              path="/eo/event/:eventId/booth"
              element={
                <RequireEo>
                  <EoBoothsPage />
                </RequireEo>
              }
            />
            <Route
              path="/eo/event/:eventId/peta"
              element={
                <RequireEo>
                  <EoMapEditorPage />
                </RequireEo>
              }
            />
            <Route
              path="/eo/*"
              element={
                <RequireEo>
                  <EoDashboardPage />
                </RequireEo>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
