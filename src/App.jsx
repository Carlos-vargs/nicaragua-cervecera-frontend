import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useState } from 'react';
import MainLayout from './components/MainLayout';
import AdminDashboard from './components/AdminDashboard';
import LoginForm from './components/LoginForm';
import './App.css';

function App() {
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(() => {
    return !!localStorage.getItem('token');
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
        </Routes>
      </div>
    </Router>
  );
}

export default App;
