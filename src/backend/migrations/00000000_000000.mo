import Map "mo:core/Map";
import Principal "mo:core/Principal";
import AccessControl "mo:caffeineai-authorization/access-control";

module {
  type TweakId = Nat;
  type Timestamp = Int;
  type ScanId = Nat;
  type SpeedTestId = Nat;
  type ChatMessageId = Nat;

  type Tier = { #free; #plus; #pro; #lifetime };

  type Activation = {
    tweakId : TweakId;
    activatedAt : Timestamp;
  };

  type SpeedTestResult = {
    id : SpeedTestId;
    downloadMbps : Float;
    uploadMbps : Float;
    latencyMs : Float;
    measuredAt : Timestamp;
  };

  type DeviceSpecs = {
    cpuModel : ?Text;
    cpuCores : ?Nat;
    ramGb : ?Nat;
    gpuModel : ?Text;
    osVersion : ?Text;
    storageGb : ?Nat;
    refreshRateHz : ?Nat;
  };

  type DeviceScan = {
    id : ScanId;
    specs : DeviceSpecs;
    recommendedTweakIds : [TweakId];
    scannedAt : Timestamp;
  };

  type SubscriptionStatus = { #active; #expired; #lifetime; #none };

  type Subscription = {
    tier : Tier;
    status : SubscriptionStatus;
    startedAt : ?Timestamp;
    renewsAt : ?Timestamp;
  };

  type ChatRole = { #user; #assistant };

  type ChatMessage = {
    id : ChatMessageId;
    role : ChatRole;
    content : Text;
    createdAt : Timestamp;
  };

  type StripeConfiguration = {
    secretKey : Text;
    allowedCountries : [Text];
  };

  type StripeState = {
    var configuration : ?StripeConfiguration;
  };

  public type OldActor = {};

  public type NewActor = {
    accessControlState : AccessControl.AccessControlState;
    stripeState : StripeState;
    activations : Map.Map<Principal, Map.Map<TweakId, Activation>>;
    subscriptions : Map.Map<Principal, Subscription>;
    speedTests : Map.Map<Principal, [SpeedTestResult]>;
    scans : Map.Map<Principal, [DeviceScan]>;
    chatHistory : Map.Map<Principal, [ChatMessage]>;
    nextScanId : { var value : ScanId };
    nextSpeedTestId : { var value : SpeedTestId };
    nextChatMessageId : { var value : ChatMessageId };
  };

  public func migration(_ : OldActor) : NewActor {
    {
      accessControlState = AccessControl.initState();
      stripeState = { var configuration = null };
      activations = Map.empty();
      subscriptions = Map.empty();
      speedTests = Map.empty();
      scans = Map.empty();
      chatHistory = Map.empty();
      nextScanId = { var value = 0 };
      nextSpeedTestId = { var value = 0 };
      nextChatMessageId = { var value = 0 };
    };
  };
};
