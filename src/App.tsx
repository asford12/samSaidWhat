import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Auth } from './components/Auth';
import { Layout } from './components/Layout';
import { Quotes } from './pages/Quotes';
import { AddQuote } from './pages/AddQuote';
import { Groups } from './pages/Groups';
import { GroupQuotes } from './pages/GroupQuotes';
import { Notifications } from './pages/Notifications';

function ProtectedRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Auth onAuthSuccess={() => {}} />;
  }

  return (
    <Layout>
      <Routes>
        <Route path="/quotes" element={<Quotes />} />
        <Route path="/quotes/add" element={<AddQuote />} />
        <Route path="/groups" element={<Groups />} />
        <Route path="/groups/:groupId" element={<GroupQuotes />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="*" element={<Navigate to="/quotes" replace />} />
      </Routes>
    </Layout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/*" element={<ProtectedRoutes />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

