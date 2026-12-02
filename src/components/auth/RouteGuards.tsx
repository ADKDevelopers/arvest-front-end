import React from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { FeatureKey, PermissionKey, UserRole } from '../../types';
import { hasUserPermission, isFeatureEnabledForClient } from '../../domain/entitlements';

export const ProtectedRoute: React.FC<{
  allowedRoles?: UserRole[];
  requiredFeature?: FeatureKey;
  requiredPermission?: PermissionKey;
  children: React.ReactNode;
}> = ({ allowedRoles, requiredFeature, requiredPermission, children }) => {
  const { currentUser, entitlements } = useApp();
  const navigate = useNavigate();

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  const roleAllowed = !allowedRoles || allowedRoles.includes(currentUser.role);
  const featureAllowed =
    currentUser.role === 'super_admin' ||
    !requiredFeature ||
    isFeatureEnabledForClient(currentUser.clientId, requiredFeature, entitlements);
  const permAllowed = hasUserPermission(currentUser, requiredPermission);

  if (!roleAllowed || !featureAllowed || !permAllowed) {
    const reason = !roleAllowed
      ? `Your current role (${currentUser.role.replace('_', ' ')}) does not have permission to access this module.`
      : !featureAllowed
        ? 'This module is currently disabled in your client feature package. Contact the platform Super Admin.'
        : 'Your account does not have the required permission for this module.';

    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center rounded-3xl border border-[#E6EBE5] bg-white p-8 text-center dark:border-[#2A302D] dark:bg-[#191D1B]">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-[#D94C4C] dark:bg-rose-950/40">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h2 className="mt-4 font-display text-xl font-bold text-[#17251D] dark:text-[#ECEFED]">
          Access Restricted
        </h2>
        <p className="mt-2 max-w-md text-sm text-[#718078]">{reason}</p>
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
