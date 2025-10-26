import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useState } from 'react';
import MainLayout from './components/MainLayout';
import AdminDashboard from './components/AdminDashboard';
import LoginForm from './components/LoginForm';
import './index.css';
import AuthService from './services/auth';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Receipt from './components/admin/invoices/Receipt';
import Unauthorized from './components/Unauthorized';

function App() {
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(() => {
    return AuthService.isAuthenticated();
  });

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Routes>
          <Route path="/" element={<MainLayout isAdminAuthenticated={isAdminAuthenticated} />} />
          <Route
            path="/login"
            element={
              <LoginForm
                onLogin={() => setIsAdminAuthenticated(true)}
                isAuthenticated={isAdminAuthenticated}
              />
            }
          />
          <Route path="/admin/invoices/receipt" element={<Receipt />} />
          <Route
            path="/admin/*"
            element={
              isAdminAuthenticated ? (
                <AdminDashboard />
              ) : (
                <LoginForm onLogin={() => setIsAdminAuthenticated(true)} />
              )
            }
          />
          <Route path="/401" element={<Unauthorized />} />
        </Routes>
        <ToastContainer />
      </div>
    </Router>
  );
}

export default App;
