# Security Spec: Kid Market World

## Data Invariants
1. A user cannot have negative coins.
2. An item cannot have a negative price.
3. A trade can only be accepted by the receiver.
4. Users cannot modify other users' inventory or coins directly.
5. Users cannot set themselves as admins or change their level past a certain logic.

## The Dirty Dozen Payloads (Target: permission denied)
1. **Self-Assigned Coins**: Try to `update` user doc and set `coins: 9999999`.
2. **Avatar Hijack**: Try to change another user's `avatar`.
3. **Trade Spoofing**: User A tries to `accept` a trade that was sent to User B.
4. **Market Manipulation**: A user tries to `update` a document in the `market` collection to lower the price of an item they want to buy.
5. **Event Forgery**: A user tries to `create` a world event that only benefits them.
6. **Negative Purchase**: Try to `buy` -10 items to gain coins (logic should be in rule too).
7. **Phantom Items**: Try to `sell` an item that is not in the inventory list.
8. **Shadow Field Injection**: Try to add `isAdmin: true` to a user profile.
9. **Timestamp Spoofing**: `create` a trade with a `createdAt` in the future.
10. **ID Poisoning**: Create a user doc with a 1MB string as ID.
11. **Inventory Bloom**: Set inventory array to 10,000 items.
12. **Status Shortcutting**: Directly update a `pending` trade to `accepted` without going through the business logic checks (if any are rule-based).

## Conflict Report
- Identity Spoofing: Blocked by `request.auth.uid` check.
- State Shortcutting: Blocked by `affectedKeys().hasOnly()` in update actions.
- Resource Poisoning: Blocked by `isValidId()` and `.size()` constraints.
