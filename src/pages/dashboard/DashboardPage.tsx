import React from 'react';
import { useApp } from '../../context/AppContext';
import { AdminDashboard } from './AdminDashboard';
import { SupervisorDashboard } from './SupervisorDashboard';

export const DashboardPage: React.FC = () => {
  const { currentUser } = useApp();
  return currentUser?.role === 'supervisor' ? <SupervisorDashboard /> : <AdminDashboard />;
};
