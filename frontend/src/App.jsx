import { Route, Routes } from 'react-router-dom';
import Layout from '@/components/Layout';
import ProtectedRoute from '@/components/ProtectedRoute';
import DashboardPage from '@/pages/DashboardPage';
import PinjamanListPage from '@/pages/PinjamanListPage';
import PinjamanDetailPage from '@/pages/PinjamanDetailPage';
import PinjamanFormPage from '@/pages/PinjamanFormPage';
import PetugasListPage from '@/pages/PetugasListPage';
import PetugasDetailPage from '@/pages/PetugasDetailPage';
import RegisterPage from '@/pages/RegisterPage';
import LoginPage from '@/pages/LoginPage';
import ProfilePage from '@/pages/ProfilePage';
import NotFoundPage from '@/pages/NotFoundPage';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route path="/pinjaman" element={<PinjamanListPage />} />
        <Route path="/pinjaman/:id" element={<PinjamanDetailPage />} />
        <Route
          path="/pinjaman/tambah"
          element={
            <ProtectedRoute requiredRole="anggota">
              <PinjamanFormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/pinjaman/:id/edit"
          element={
            <ProtectedRoute requiredRole="petugas">
              <PinjamanFormPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/petugas"
          element={
            <ProtectedRoute requiredRole="petugas">
              <PetugasListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/petugas/:id"
          element={
            <ProtectedRoute requiredRole="petugas">
              <PetugasDetailPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profil"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
