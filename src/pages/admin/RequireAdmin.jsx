import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

export default function RequireAdmin({ children }) {
  const { admin, loading } = useAuth();
  if (loading) return <div className="admin-loading"><div className="spinner" /></div>;
  if (!admin) return <Navigate to="/admin/login" replace />;
  return children;
}
