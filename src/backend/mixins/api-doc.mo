mixin () {
  public query func getApiDoc() : async Text {
    "# Windows Gaming Performance Optimizer — Backend API\n" #
    "\n" #
    "This canister backs a Windows gaming-performance optimizer. It serves a catalog of real Windows tweaks, tracks which tweaks each user has activated, stores measured network speed-test results and device scans, manages subscription tiers (Free, Plus, Pro, Lifetime), and provides a Pro/Lifetime-only AI assistant. It also exposes its stored data through the OQL query layer (`schema()` / `execute()`).\n" #
    "\n" #
    "## Authentication and identity\n" #
    "\n" #
    "- The app signs users in with Internet Identity. The frontend pins an Internet Identity derivation origin, published at `/.well-known/ii-derivation-origin` when available. An agent already holding the user's Internet Identity authorization derives the correct per-app principal against that origin (for example `icp identity link web <name> --app <host>`). Such a delegation acts with the user's full authority in this app until it expires.\n" #
    "- Registration: a direct API caller must register once by calling `_initialize_access_control()` as a signed-in (non-anonymous) caller before any role-guarded call. The first caller to initialize becomes the app's admin; later callers become regular users. A principal that never signed in through the app's frontend is unregistered even if it belongs to the app's owner, and a principal derived against a different origin is a different principal than the one the frontend registered.\n" #
    "- Most read endpoints are open to any caller (including anonymous). Endpoints that persist per-user data require a signed-in caller and trap with `Sign in required` (or a feature-specific message) for anonymous callers.\n" #
    "- Admin-only endpoints (for example `setStripeConfiguration`, `assignCallerUserRole`) trap with `Unauthorized: Only admins can perform this action` for non-admins.\n" #
    "\n" #
    "## Units and encodings\n" #
    "\n" #
    "- Timestamps (`activatedAt`, `measuredAt`, `scannedAt`, `createdAt`, `startedAt`, `renewsAt`) are signed `Int` nanoseconds since the Unix epoch (`Time.now()`).\n" #
    "- Speed values are `Float` in megabits per second (Mbps); latency is `Float` in milliseconds.\n" #
    "- Prices are integer US cents: Plus 500, Pro 2000, Lifetime 5000.\n" #
    "- Identifiers (`TweakId`, `ScanId`, `SpeedTestId`, `ChatMessageId`) are `Nat` counters starting at 0.\n" #
    "- Optional fields use `null` for \"unknown / not reported\".\n" #
    "\n" #
    "## Tweak catalog and activations\n" #
    "\n" #
    "- `listTweaks() : [Tweak]` — the full static catalog of real Windows tweaks (id, name, category, command, description, expectedEffect, risk, requiresReboot, minTier). Open to all callers.\n" #
    "- `getActivations() : [TweakId]` — the caller's currently activated tweak ids.\n" #
    "- `getActivationAllowance() : ActivationAllowance` — the caller's tier, activation count, activation limit (`null` = unlimited) and remaining allowance.\n" #
    "- `activateTweak(tweakId) : ActivationAllowance` — activates a tweak for the caller. Requires sign-in. Traps with `Unknown tweak` for an unknown id, `This tweak requires a higher subscription tier` when the caller's tier does not unlock it, and `Free tier activation limit reached (10). Upgrade to activate more tweaks.` when the Free cap is hit. Activating an already-active tweak is idempotent and returns the current allowance.\n" #
    "- `deactivateTweak(tweakId) : ActivationAllowance` — removes a tweak activation for the caller. Requires sign-in. Idempotent.\n" #
    "\n" #
    "## Network speed test\n" #
    "\n" #
    "- `runSpeedTest() : SpeedTestResult` — performs a real measurement against a live public speed-test service via bounded HTTP outcalls and stores the result for the caller. Requires sign-in. Traps with `Speed-test service unavailable` or `Speed-test service returned no data` when the provider fails. Each call appends a new result; retrying after a failure is safe because nothing is stored on failure.\n" #
    "- `getSpeedTestHistory(limit) : [SpeedTestResult]` — the caller's most recent results, newest first, capped at `limit`.\n" #
    "\n" #
    "## Device scan\n" #
    "\n" #
    "- `submitDeviceScan(specs) : DeviceScan` — stores a scan (specs detected client-side) and returns it with `recommendedTweakIds` derived from the reported specs. Requires sign-in. Unreported (`null`) specs never trigger a recommendation.\n" #
    "- `getLatestScan() : ?DeviceScan` — the caller's most recent scan, or `null`.\n" #
    "\n" #
    "## Subscriptions and payments\n" #
    "\n" #
    "- `getSubscription() : Subscription` — the caller's subscription; Free with status `none` when none exists.\n" #
    "- `createTierCheckout(request) : CheckoutSession` — creates a Stripe checkout session for a paid tier. Traps with `Invalid tier: choose Plus, Pro or Lifetime` for Free, `You already hold this tier` when the caller already holds it, and `Payment processing is not configured` when Stripe is not set up. Returns `{ sessionId; url }`.\n" #
    "- `confirmTierCheckout(sessionId) : Subscription` — confirms a completed checkout and upgrades the caller's tier. Traps with `Payment could not be confirmed: <error>`, `This checkout belongs to a different user`, or `Could not determine the purchased tier`. Lifetime sets status `lifetime` with no renewal; monthly tiers set status `active` with `renewsAt` one month (30 days) ahead. Calling it again for the same session re-applies the same tier (idempotent).\n" #
    "- `isStripeConfigured() : Bool` — whether Stripe is configured.\n" #
    "- `setStripeConfiguration(config)` — admin only; stores the Stripe secret key and allowed countries.\n" #
    "- `getStripeSessionStatus(sessionId)` — reads a Stripe checkout session's status.\n" #
    "- `createCheckoutSession(items, successUrl, cancelUrl)` — generic Stripe checkout for arbitrary items.\n" #
    "\n" #
    "## AI assistant (Pro and Lifetime only)\n" #
    "\n" #
    "- `sendAssistantMessage(prompt) : ChatMessage` — sends a message to the built-in AI assistant and stores the exchange. Traps with `The AI assistant requires a Pro or Lifetime subscription` when the caller's tier does not unlock it, and `Message cannot be empty` for blank input. The reply is generated by Caffeine Inference; a failure traps with `The AI assistant could not generate a reply, please try again` and stores nothing.\n" #
    "- `getChatHistory() : [ChatMessage]` — the caller's saved conversation, oldest first.\n" #
    "- `clearChatHistory()` — clears the caller's saved conversation. Destructive and idempotent.\n" #
    "\n" #
    "## Authorization and roles\n" #
    "\n" #
    "- `getCallerUserRole() : UserRole` — the caller's role.\n" #
    "- `isCallerAdmin() : Bool` — whether the caller is an admin.\n" #
    "- `assignCallerUserRole(user, role)` — admin only; assigns a role to a principal.\n" #
    "- `_initialize_access_control()` — registers the caller (see Authentication).\n" #
    "\n" #
    "## OQL data access\n" #
    "\n" #
    "- `schema() : Text` — JSON schema of the queryable entities: `activation`, `speedTest`, `deviceScan`, `chatMessage`. All are scoped per user: a signed-in caller reads only their own rows; anonymous callers read none.\n" #
    "- `execute(qJson) : Result` — runs a JSON query against those entities, honouring the same per-user scoping. An invalid query traps with `OQL: invalid query — <detail>`.\n" #
    "\n" #
    "## Lifecycle, retries and gotchas\n" #
    "\n" #
    "- All per-user data is keyed by the caller's principal; two principals never share rows.\n" #
    "- Mutations that persist data (`activateTweak`, `deactivateTweak`, `runSpeedTest`, `submitDeviceScan`, `confirmTierCheckout`, `sendAssistantMessage`) are safe to retry: activation/deactivation are idempotent, and the others only store on success.\n" #
    "- `runSpeedTest` and the Stripe calls perform HTTP outcalls and can take several seconds; poll `getSpeedTestHistory` / `getSubscription` afterwards rather than assuming immediate completion.\n" #
    "- The AI assistant and speed test depend on external services and can fail transiently; surface the trap message to the user and allow a retry."
  };
};
