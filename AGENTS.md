# Project Guidance

## User Preferences

- Every optimization must be a real, legitimate Windows change with an accurate description
- Network speed results must be real measurements, never placeholder numbers
- Free tier is limited to 10 activations
- The app offers more than 20 tweaks
- The Pro tier includes a built-in AI assistant tab
- Lifetime is a one-time payment rather than monthly

## Accepted Requirements

- 24 real Windows gaming-performance tweaks with descriptions and activation buttons
- Network speed tester with real measurements
- Device scan that diagnoses recommended tweaks from the user's specs
- Free, Plus $5, Pro $20 and Lifetime $50 tiers with Free capped at 10 activations
- Pro and Lifetime unlock an AI assistant tab

## Verified Commands

- **typecheck**: `pnpm typecheck`
- **fix**: `pnpm fix`
- **build**: `pnpm build`

## Learnings

- Backend commands from src/backend: mops check --fix, mops build. Bindings from repo root: pnpm bindgen.
- MixinStripe already declares the public query transform; never redeclare it in main.mo or M0051 duplicate fires.
- Use Nat.sub(a, b) instead of a - b to avoid the M0155 trap warning on inferred Nat subtraction.
- OQL manual entities need .ownedBy("owner") before .scopedPerUser(); a payload owner column alone traps at build.
- Tier, RiskLevel and TweakCategory are Motoko value enums; in the frontend compare with Tier.free and friends, never string literals.
- The speed test calls a live public service and traps on failure, so the page catches the mutation rejection instead of matching a typed error variant.
- Tweaks route declares validateSearch {q?,category?}; useSearch({from:'/'}) plus navigate({search:(prev)=>...}) keeps filters in the URL.
