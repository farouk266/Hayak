import {LEGAL_DOCUMENTS} from "./legal-documents.js";

export const PARTNER_AGREEMENT_VERSION=LEGAL_DOCUMENTS.partner_agreement.version;
export const LEGAL_SERVICES_VERSION=LEGAL_DOCUMENTS.legal_services.version;
export const PARTNER_ACCOUNT_TYPES=Object.freeze([
  'owner','broker','provider','lawyer','law_firm','contractor','engineer',
  'furniture_seller','company'
]);

export const STAFF_PERMISSIONS = Object.freeze({
  super_admin: ['*'],
  admin: ['listings:manage','requests:manage','providers:manage','governorate:manage','staff:manage','marketing:manage'],
  governorate_admin: ['listings:manage','requests:manage','providers:review','governorate:manage'],
  staff: ['requests:read','requests:update','providers:review'],
  marketing: ['listings:read','marketing:publish'],
  legal_lawyer: ['legal:review','legal:case:update']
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

export function requiresPartnerAgreement(accountType) {
  return PARTNER_ACCOUNT_TYPES.includes(accountType);
}

export function canSubmitLegalRequest(user) {
  return Boolean(user?.uid);
}

export function canReviewLegalRequest(user,provider) {
  return hasPermission(user,'legal:review')
    && provider?.approved===true
    && provider?.lawyerVerified===true
    && ['lawyer','law_firm'].includes(provider.type);
}

export function consentDocumentPath(uid,version) {
  return ['consent_logs',uid,'entries',version];
}
