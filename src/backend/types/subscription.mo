import Common "common";
import Tweaks "tweaks";

module {
  public type SubscriptionStatus = {
    #active;
    #expired;
    #lifetime;
    #none;
  };

  public type Subscription = {
    tier : Tweaks.Tier;
    status : SubscriptionStatus;
    startedAt : ?Common.Timestamp;
    renewsAt : ?Common.Timestamp; // null for free and lifetime
  };

  public type CheckoutRequest = {
    tier : Tweaks.Tier;
    successUrl : Text;
    cancelUrl : Text;
  };

  public type CheckoutSession = {
    sessionId : Text;
    url : Text;
  };

  public type CheckoutError = {
    #invalidTier;
    #alreadySubscribed;
    #paymentUnavailable : Text;
  };
};
