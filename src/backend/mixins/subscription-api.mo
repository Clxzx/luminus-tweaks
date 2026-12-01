import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import AccessControl "mo:caffeineai-authorization/access-control";
import Stripe "mo:caffeineai-stripe/stripe";
import OutCall "mo:caffeineai-http-outcalls/outcall";
import Common "../types/common";
import Tweaks "../types/tweaks";
import Subscription "../types/subscription";
import SubscriptionLib "../lib/subscription";

mixin (
  accessControlState : AccessControl.AccessControlState,
  stripeState : Stripe.StripeState,
  subscriptions : Map.Map<Principal, Subscription.Subscription>,
  transform : OutCall.Transform,
) {
  // The caller's current subscription (Free by default).
  public query ({ caller }) func getSubscription() : async Subscription.Subscription {
    switch (subscriptions.get(caller)) {
      case (?sub) { sub };
      case (null) { SubscriptionLib.defaultSubscription() };
    };
  };

  // Creates a Stripe checkout session for the chosen tier.
  public shared ({ caller }) func createTierCheckout(request : Subscription.CheckoutRequest) : async Subscription.CheckoutSession {
    if (not (SubscriptionLib.isPurchasable(request.tier))) {
      Runtime.trap("Invalid tier: choose Plus, Pro or Lifetime");
    };
    switch (subscriptions.get(caller)) {
      case (?sub) {
        if (sub.tier == request.tier) {
          Runtime.trap("You already hold this tier");
        };
      };
      case (null) {};
    };
    let configuration = switch (stripeState.configuration) {
      case (null) { Runtime.trap("Payment processing is not configured") };
      case (?config) { config };
    };
    let price = SubscriptionLib.priceInCents(request.tier)
      ?? Runtime.trap("Invalid tier");
    let item : Stripe.ShoppingItem = {
      currency = "usd";
      productName = SubscriptionLib.productName(request.tier);
      productDescription = SubscriptionLib.productDescription(request.tier);
      priceInCents = price;
      quantity = 1;
    };
    let reply = await Stripe.createCheckoutSession(
      configuration,
      caller,
      [item],
      request.successUrl,
      request.cancelUrl,
      transform,
    );
    let sessionId = SubscriptionLib.jsonStringField(reply, "id")
      ?? Runtime.trap("Stripe did not return a session id");
    let url = SubscriptionLib.jsonStringField(reply, "url")
      ?? Runtime.trap("Stripe did not return a checkout url");
    { sessionId; url };
  };

  // Confirms a completed checkout and upgrades the caller's tier.
  public shared ({ caller }) func confirmTierCheckout(sessionId : Text) : async Subscription.Subscription {
    let configuration = switch (stripeState.configuration) {
      case (null) { Runtime.trap("Payment processing is not configured") };
      case (?config) { config };
    };
    let status = await Stripe.getSessionStatus(configuration, sessionId, transform);
    switch (status) {
      case (#failed({ error })) {
        Runtime.trap("Payment could not be confirmed: " # error);
      };
      case (#completed({ response; userPrincipal })) {
        switch (userPrincipal) {
          case (?principalText) {
            if (principalText != caller.toText()) {
              Runtime.trap("This checkout belongs to a different user");
            };
          };
          case (null) {};
        };
        let tier = tierFromSession(response)
          ?? Runtime.trap("Could not determine the purchased tier");
        let now = Time.now();
        let sub : Subscription.Subscription = if (SubscriptionLib.isOneTime(tier)) {
          {
            tier;
            status = #lifetime;
            startedAt = ?now;
            renewsAt = null;
          };
        } else {
          {
            tier;
            status = #active;
            startedAt = ?now;
            renewsAt = ?(now + renewalPeriodNanos());
          };
        };
        subscriptions.add(caller, sub);
        sub;
      };
    };
  };

  // One month in nanoseconds (30 days).
  func renewalPeriodNanos() : Common.Timestamp {
    30 * 24 * 60 * 60 * 1_000_000_000;
  };

  // Reads the purchased tier from the Stripe session response text.
  func tierFromSession(response : Text) : ?Tweaks.Tier {
    switch (SubscriptionLib.jsonNatField(response, "amount_total")) {
      case (?cents) { SubscriptionLib.tierFromAmountCents(cents) };
      case (null) { null };
    };
  };
};
