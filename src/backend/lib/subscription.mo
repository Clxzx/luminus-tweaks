import Common "../types/common";
import Subscription "../types/subscription";
import Tweaks "../types/tweaks";
import Text "mo:core/Text";
import Iter "mo:core/Iter";

module {
  // Default subscription for a user with no purchase: Free tier, no renewal.
  public func defaultSubscription() : Subscription.Subscription {
    {
      tier = #free;
      status = #none;
      startedAt = null;
      renewsAt = null;
    };
  };

  // Price in cents for a tier (Plus 500, Pro 2000, Lifetime 5000).
  public func priceInCents(tier : Tweaks.Tier) : ?Nat {
    switch (tier) {
      case (#free) { null };
      case (#plus) { ?500 };
      case (#pro) { ?2000 };
      case (#lifetime) { ?5000 };
    };
  };

  // Whether a subscription is currently active (paid and not expired, or lifetime).
  public func isActive(sub : Subscription.Subscription, now : Common.Timestamp) : Bool {
    switch (sub.status) {
      case (#lifetime) { true };
      case (#active) {
        switch (sub.renewsAt) {
          case (null) { true };
          case (?renewsAt) { now < renewsAt };
        };
      };
      case (_) { false };
    };
  };

  // Human-readable product name for a paid tier.
  public func productName(tier : Tweaks.Tier) : Text {
    switch (tier) {
      case (#free) { "Free" };
      case (#plus) { "Plus" };
      case (#pro) { "Pro" };
      case (#lifetime) { "Lifetime" };
    };
  };

  // Product description for a paid tier.
  public func productDescription(tier : Tweaks.Tier) : Text {
    switch (tier) {
      case (#free) { "Free tier" };
      case (#plus) { "Plus tier - monthly subscription" };
      case (#pro) { "Pro tier - monthly subscription with AI assistant" };
      case (#lifetime) { "Lifetime tier - one-time purchase, never renews" };
    };
  };

  // Whether a tier is a one-time purchase (Lifetime) rather than a monthly plan.
  public func isOneTime(tier : Tweaks.Tier) : Bool {
    switch (tier) {
      case (#lifetime) { true };
      case (_) { false };
    };
  };

  // Whether a tier is a valid purchasable tier (any paid tier).
  public func isPurchasable(tier : Tweaks.Tier) : Bool {
    switch (tier) {
      case (#free) { false };
      case (_) { true };
    };
  };

  // Maps a Stripe amount in cents back to the purchased tier.
  public func tierFromAmountCents(cents : Nat) : ?Tweaks.Tier {
    switch (cents) {
      case (500) { ?#plus };
      case (2000) { ?#pro };
      case (5000) { ?#lifetime };
      case (_) { null };
    };
  };

  // Extracts a top-level integer field value from a JSON object text.
  public func jsonNatField(json : Text, field : Text) : ?Nat {
    let pattern = "\"" # field # "\":";
    let parts = json.split(#text pattern);
    switch (parts.next()) {
      case (null) { null };
      case (?_) {
        switch (parts.next()) {
          case (null) { null };
          case (?after) {
            let digits = after.toIter().takeWhile(func c = c >= '0' and c <= '9').toArray();
            if (digits.size() == 0) { null } else {
              Text.fromIter(digits.values()).toNat();
            };
          };
        };
      };
    };
  };

  // Extracts a top-level string field value from a JSON object text.
  public func jsonStringField(json : Text, field : Text) : ?Text {
    let pattern = "\"" # field # "\":\"";
    let parts = json.split(#text pattern);
    switch (parts.next()) {
      case (null) { null };
      case (?_) {
        switch (parts.next()) {
          case (null) { null };
          case (?after) {
            switch (after.split(#text "\"").next()) {
              case (null) { null };
              case (?value) {
                if (value.size() > 0) { ?value } else { null };
              };
            };
          };
        };
      };
    };
  };
};
