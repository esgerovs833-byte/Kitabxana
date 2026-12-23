# KitabOra Security Specification

## 1. Data Invariants
1. Public catalog entities (`books`, `authors`, `publishers`, `genres`, `categories`, `collections`, `quotes`, `settings`) are readable by all visitors and writable strictly by verified administrators (`isAdmin()`).
2. User PII (`users/{userId}`) is isolated so only the document owner (`request.auth.uid == userId`) or an administrator can read or update it. Self-assignment of roles or admin flags is forbidden.
3. User interaction subcollections (`users/{userId}/favorites/{bookId}`, `users/{userId}/cart/{bookId}`) are strictly private to `userId` and enforce positive integer quantities (`1..99`) and valid IDs.
4. Customer `orders` enforce `userId == request.auth.uid` on creation, initial status `'Gözləmədə'`, non-empty `items` array bounded to `<= 50`, and strict state transitions; terminal states (`Tamamlandı`, `Ləğv edildi`) cannot be altered by customers.
5. `reviews` require `isVerifiedUser()`, valid `rating` (`1..5`), bounded `comment` (`<= 1500`), and `userId == request.auth.uid` on creation; only the review owner or admin can edit or delete.
6. `newsletter` allows email submission with bounded string length (`<= 200`) and email format validation, while preventing public listing/scraping of subscriber emails.

## 2. The "Dirty Dozen" Payloads
1. Unauthenticated user attempting to create a book in `/books/{bookId}`.
2. Non-admin signed-in user attempting to update `/settings/storefront` (`bookOfTheDayId`).
3. Unverified email user (`email_verified == false`) claiming admin email to write to `/authors/{authorId}`.
4. Customer A attempting to `get` or `list` Customer B's `/users/{userId}` PII document.
5. Customer creating `/users/{userId}` with a shadow field `isAdmin: true` or `role: "admin"`.
6. Customer creating an `/orders/{orderId}` with `userId` spoofed to another user's UID.
7. Customer creating an `/orders/{orderId}` with pre-approved status `'Tamamlandı'` instead of `'Gözləmədə'`.
8. Customer updating their own `/orders/{orderId}` after it reached terminal status `'Tamamlandı'`.
9. User attempting to `list` all `/orders` without filtering by `userId == request.auth.uid`.
10. User attempting to inject a 200KB string into `/reviews/{reviewId}.comment` or an oversized document ID.
11. Anonymous visitor attempting to `list` `/newsletter` subscriber emails.
12. User creating a `/users/{userId}/cart/{bookId}` item with negative quantity `-5` or shadow field `priceOverride: 0`.
