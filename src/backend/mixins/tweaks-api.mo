import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import AccessControl "mo:caffeineai-authorization/access-control";
import Common "../types/common";
import Tweaks "../types/tweaks";
import Subscription "../types/subscription";
import TweaksLib "../lib/tweaks";

mixin (
  accessControlState : AccessControl.AccessControlState,
  activations : Map.Map<Principal, Map.Map<Common.TweakId, Tweaks.Activation>>,
  subscriptions : Map.Map<Principal, Subscription.Subscription>,
) {
  // Full tweak catalog with the caller's activation state merged in.
  public query func listTweaks() : async [Tweaks.Tweak] {
    TweaksLib.catalog();
  };

  // The caller's currently activated tweak ids.
  public query ({ caller }) func getActivations() : async [Common.TweakId] {
    switch (activations.get(caller)) {
      case (?userActivations) {
        userActivations.values().map(func a = a.tweakId).toArray();
      };
      case (null) { [] };
    };
  };

  // Activation count and remaining allowance for the caller's tier.
  public query ({ caller }) func getActivationAllowance() : async Tweaks.ActivationAllowance {
    allowanceFor(caller);
  };

  // Activates a tweak for the caller, enforcing tier unlock and the Free cap.
  public shared ({ caller }) func activateTweak(tweakId : Common.TweakId) : async Tweaks.ActivationAllowance {
    requireSignedIn(caller);
    let tweak = TweaksLib.findTweak(tweakId) ?? Runtime.trap("Unknown tweak");
    let tier = callerTier(caller);
    if (not TweaksLib.tierUnlocks(tier, tweak.minTier)) {
      Runtime.trap("This tweak requires a higher subscription tier");
    };
    let userActivations = switch (activations.get(caller)) {
      case (?existing) { existing };
      case (null) {
        let created = Map.empty<Common.TweakId, Tweaks.Activation>();
        activations.add(caller, created);
        created;
      };
    };
    if (userActivations.containsKey(tweakId)) {
      return allowanceFor(caller);
    };
    switch (TweaksLib.activationLimit(tier)) {
      case (?limit) {
        if (userActivations.size() >= limit) {
          Runtime.trap("Free tier activation limit reached (10). Upgrade to activate more tweaks.");
        };
      };
      case (null) {};
    };
    userActivations.add(tweakId, { tweakId; activatedAt = Time.now() });
    allowanceFor(caller);
  };

  // Deactivates a tweak for the caller.
  public shared ({ caller }) func deactivateTweak(tweakId : Common.TweakId) : async Tweaks.ActivationAllowance {
    requireSignedIn(caller);
    switch (activations.get(caller)) {
      case (?userActivations) { userActivations.remove(tweakId) };
      case (null) {};
    };
    allowanceFor(caller);
  };

  func requireSignedIn(caller : Principal) {
    if (caller.isAnonymous()) {
      Runtime.trap("Sign in required");
    };
  };

  func callerTier(caller : Principal) : Tweaks.Tier {
    switch (subscriptions.get(caller)) {
      case (?sub) { sub.tier };
      case (null) { #free };
    };
  };

  func allowanceFor(caller : Principal) : Tweaks.ActivationAllowance {
    let tier = callerTier(caller);
    let count = switch (activations.get(caller)) {
      case (?userActivations) { userActivations.size() };
      case (null) { 0 };
    };
    let limit = TweaksLib.activationLimit(tier);
    let remaining = switch (limit) {
      case (?l) { if (count >= l) { ?0 } else { ?Nat.sub(l, count) } };
      case (null) { null };
    };
    {
      tier;
      activationCount = count;
      activationLimit = limit;
      remaining;
    };
  };
};
