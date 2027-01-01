# Security and deployment notes

## Firebase role claims

Only a trusted server using the Firebase Admin SDK may set custom claims. Never accept role, permission, or governorate values from a browser form or a Firestore user-editable profile. The `staff_roles` collection is not an authorization source; Firestore rules authorize from verified ID-token claims and the explicitly configured bootstrap admin email.

Example trusted Admin SDK flow (run only in an authenticated server/admin environment):

```js
const auth = getAuth();
const user = await auth.getUser(uid);
const previous = user.customClaims || {};
await auth.setCustomUserClaims(uid, {
  ...previous,
  role: 'governorate_admin',
  governorate: 'Cairo',
  permissions: ['governorate:manage']
});
```

For staff and marketing accounts, assign only the required permissions and omit `governorate` unless the role is geographically scoped. Use `role: 'legal_lawyer'` only after a separate license review; legal document access is additionally enforced by `providers/{uid}.approved`, `lawyerVerified`, and assignment to the record. After changing claims, require the user to refresh their Firebase ID token before relying on the new claims.

The agreement and legal-disclaimer consent records are append-only under `consent_logs/{uid}/entries/{entryId}`. Each current-version marker uses the version as its entry ID; subsequent legal-request acceptances are additional immutable entries linked by `contextId`. Updating gated legal text requires a new version identifier in `legal-documents.js` and matching current-version IDs in `_firebase/firestore.rules`; `permissions.js` derives the client versions from the document definitions. Deploy the rules with the content change.

## Firestore rules

Rules are maintained at `_firebase/firestore.rules`, as configured by `firebase.json`. Deploy with:

```sh
firebase deploy --only firestore:rules --project hayak-167c6
```

Run rules tests in the Firebase Emulator Suite before production deployment. Static Pages exclusions do not replace Firestore authorization.

## Static hosting

The repository's GitHub Pages deployment is currently configured as a legacy build from `main` at the repository root. GitHub Pages does not consume Cloudflare `_headers` or `_redirects`; `account/index.html` supplies the directory route, but HTTP `Cache-Control: no-store` must be verified on the live host and requires an upstream Worker or Cloudflare Pages configuration. No Worker source or Wrangler deployment config is present here.

## Reminder delivery

The browser writes owner-scoped reminder records and immutable pending events to `reminder_queue`. No scheduler, webhook sender, email, push service, or Cloudflare Worker is configured in this repository. `reminder-scheduler.stub.js` is an adapter-driven example only. A trusted scheduled backend must read pending jobs with server credentials, confirm the current reminder is still scheduled and due, deliver idempotently using `deliveryKey`, and update queue status. Never expose queue reads or delivery credentials to browser clients.
