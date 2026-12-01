# Security Specification & Threat Model

## 1. Data Invariants
- **Identity Invariant**: Every document in `/users/{userId}`, `/users/{userId}/customPresets/{presetId}`, `/users/{userId}/customCategories/{categoryId}`, and `/users/{userId}/savedCalculations/{calculationId}` must belong strictly to `request.auth.uid == userId`.
- **Schema & Type Invariant**: Field types and maximum string lengths must be strictly checked on every create and update operation.
- **Timestamp Invariant**: `createdAt` and `updatedAt` must be valid timestamp/date strings or server timestamps.
- **Owner Lock Invariant**: `userId` field in nested documents must strictly equal `request.auth.uid` and cannot be altered on updates.

## 2. The Dirty Dozen Test Payloads
1. **Unauthenticated Read/Write**: Attempting to create or read `/users/victim_123` without being signed in.
2. **Cross-User Account Hijack**: Authenticated User A attempting to write to `/users/UserB`.
3. **Preset Identity Spoofing**: User A attempting to create a preset under `/users/UserA/customPresets/p1` with `userId: "UserB"`.
4. **Preset Price Overflow/Poisoning**: Creating a preset with non-numeric or negative infinity `pricePerKg`.
5. **Junk String ID Injection**: Attempting to create a document with a 2KB junk character string ID.
6. **Shadow Field Injection**: Injecting an unauthorized field `isAdmin: true` into `UserProfile`.
7. **Category Name Oversize**: Creating a category with a 500-character string name (violating max length of 50).
8. **Calculation Ledger Price Manipulation**: Updating a saved calculation entry to change its `userId` to another account.
9. **Receipt Weight Negative Injection**: Attempting to save a calculation with negative `weightGrams`.
10. **Custom Icon Script Injection**: Storing an icon payload containing 500 HTML/script tags instead of a simple emoji or icon code.
11. **Immutable User ID Mutation**: Attempting to update `userId` on an existing custom preset document.
12. **Blanket Query Scraping**: Attempting to query all custom presets across all users using a collectionGroup query.

All Dirty Dozen payloads must be blocked and return `PERMISSION_DENIED`.
