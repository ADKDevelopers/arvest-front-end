import React from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';

export const ProtectedRoute: React.FC<{
  allowedRoles?: UserRole[];
  children: React.ReactNode;
}> = ({ allowedRoles, children }) => {
  const { currentUser } = useApp();
  const navigate = useNavigate();

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center rounded-3xl border border-[#E6EBE5] bg-white p-8 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-[#D94C4C]">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h2 className="mt-4 font-display text-xl font-bold text-[#17251D]">Access Restricted</h2>
        <p className="mt-2 max-w-md text-sm text-[#718078]">
          Your current role (<span className="font-semibold capitalize">{currentUser.role}</span>)
          does not have permission to access this module. Contact an Administrator if you need
          elevated privileges.
        </p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="mt-6 rounded-xl bg-[#174D35] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#123D2A]"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  return <>{children}</>;
};
