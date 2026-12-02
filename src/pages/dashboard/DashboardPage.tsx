import React from 'react';
import { useApp } from '../../context/AppContext';
import { AdminDashboard } from './AdminDashboard';
import { SupervisorDashboard } from './SupervisorDashboard';
import { SuperAdminDashboardPage } from '../superadmin/SuperAdminDashboardPage';

export const DashboardPage: React.FC = () => {
  const { currentUser } = useApp();
  if (currentUser?.role === 'super_admin') return <SuperAdminDashboardPage />;
  return currentUser?.role === 'supervisor' ? <SupervisorDashboard /> : <AdminDashboard />;
};
