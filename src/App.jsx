import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { PlaceholderPage } from './components/PlaceholderPage';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route
            path="/"
            element={
              <PlaceholderPage
                title="Beranda dan Temukan Event"
                description="Daftar event ramah difabel dengan pencarian, kategori waktu, dan filter aksesibilitas."
                taskId="T07 (F02)"
              />
            }
          />
          <Route
            path="/kartu-bicara"
            element={
              <PlaceholderPage
                title="Kartu Bicara"
                description="Kartu teks layar penuh untuk berkomunikasi tanpa suara. Dapat dipakai secara offline."
                taskId="T08 (F08)"
              />
            }
          />
          <Route
            path="/tiket-saya"
            element={
              <PlaceholderPage
                title="Tiket Saya"
                description="Daftar tiket dengan kode QR dan short code untuk check-in."
                taskId="T12 (F09)"
              />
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
          <Route
            path="/masuk"
            element={
              <PlaceholderPage
                title="Masuk dan Daftar Pengunjung"
                description="Masuk atau buat akun pengunjung untuk memesan tiket dan melihat Tiket Saya."
                taskId="T03 (F03)"
              />
            }
          />
          <Route
            path="/eo/masuk"
            element={
              <PlaceholderPage
                title="Masuk Penyelenggara (EO)"
                description="Halaman masuk khusus akun penyelenggara event."
                taskId="T03 (F03)"
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
