export const STAFF_PERMISSIONS = Object.freeze({
  super_admin: ['*'],
  admin: ['listings:manage','requests:manage','providers:manage','governorate:manage','staff:manage','marketing:manage'],
  governorate_admin: ['listings:manage','requests:manage','providers:review','governorate:manage'],
  staff: ['requests:read','requests:update','providers:review'],
  marketing: ['listings:read','marketing:publish']
});

export function hasPermission(user, permission, governorate) {
  const claims=user?.token||user;
  const role=claims?.role;
  if(!role||!STAFF_PERMISSIONS[role])return false;
  const scoped=role==='governorate_admin';
  if(scoped&&(!governorate||claims.governorate!==governorate))return false;
  const explicit=Array.isArray(claims.permissions)?claims.permissions:[];
  return STAFF_PERMISSIONS[role].includes('*')
    || STAFF_PERMISSIONS[role].includes(permission)
    || explicit.includes(permission);
}

export function canManageGovernorate(user, governorate) {
  return hasPermission(user,'governorate:manage',governorate);
}
