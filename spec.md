# LinkTree

## Current State
The admin panel at `/admin` currently requires two steps to log in:
1. Enter the password `Admin123@` (verified via `adminLogin` backend query)
2. Complete an Internet Identity (II) popup to get a non-anonymous principal, which is then registered as admin via `_initializeAccessControlWithSecret`

The write operations (addLink, deleteLink, etc.) all check `AccessControl.hasPermission` which requires the caller's principal to be registered as admin. The `access-control.mo` skips anonymous callers.

## Requested Changes (Diff)

### Add
- Backend: a new `shared` function `adminPasswordRegister(password: Text)` that registers the caller as admin if password matches `"Admin123@"`, regardless of whether the caller is anonymous or not. This replaces the need for Internet Identity.
- Backend: update `access-control.mo` `initialize` to allow anonymous principals to be registered (remove the `isAnonymous` guard), OR add a separate direct registration path in main.mo.

### Modify
- Backend `main.mo`: add `adminPasswordRegister` shared function that calls `_initializeAccessControlWithSecret` logic inline or a new AccessControl function, granting admin to the caller using the password.
- Backend `access-control.mo`: update `initialize` to remove the `if (caller.isAnonymous()) { return }` guard so anonymous principals can become admin.
- Frontend `AdminPage.tsx`: remove all Internet Identity logic. After password is verified via `adminPasswordRegister`, the caller is registered as admin. No II popup shown. Directly show the dashboard.
- Frontend `useActor.ts`: remove the `_initializeAccessControlWithSecret` call that requires the admin token from URL params. The actor is always used as-is (anonymous or not).
- Frontend `useQueries.ts`: update `useAdminPasswordLogin` to call the new `adminPasswordRegister` mutation.

### Remove
- The intermediate "Opening authentication..." loading state and II login step in `AdminPage.tsx`
- The `storeSessionParameter`/`getSecretParameter` admin token storage (no longer needed)
- Import of `useInternetIdentity` from `AdminPage.tsx` (no longer needed for login flow)

## Implementation Plan
1. Update `access-control.mo` to remove anonymous principal guard in `initialize()`
2. Add `adminPasswordRegister` shared function to `main.mo` that calls the access control initialize with the admin token env var
3. Update `backend.d.ts` to add `adminPasswordRegister(password: string): Promise<boolean>`
4. Update `useQueries.ts`: replace `useAdminPasswordLogin` to call `adminPasswordRegister` instead of `adminLogin`
5. Update `useActor.ts`: remove the `_initializeAccessControlWithSecret` call and admin token logic
6. Update `AdminPage.tsx`: remove II flow, after successful password register, set local `isAdminSession` state and show dashboard directly
