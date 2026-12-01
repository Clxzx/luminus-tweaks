import Common "../types/common";
import Tweaks "../types/tweaks";
import TweaksLib "../lib/tweaks";

// Thin re-export surface for the tweaks domain. The public endpoints live in
// mixins/tweaks-api.mo; this module exposes the catalog helpers for reuse.
module {
  public func catalog() : [Tweaks.Tweak] {
    TweaksLib.catalog();
  };

  public func findTweak(id : Common.TweakId) : ?Tweaks.Tweak {
    TweaksLib.findTweak(id);
  };

  public func tierUnlocks(tier : Tweaks.Tier, minTier : Tweaks.Tier) : Bool {
    TweaksLib.tierUnlocks(tier, minTier);
  };

  public func activationLimit(tier : Tweaks.Tier) : ?Nat {
    TweaksLib.activationLimit(tier);
  };
};
