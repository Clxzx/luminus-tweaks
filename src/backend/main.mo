import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Iter "mo:core/Iter";
import AccessControl "mo:caffeineai-authorization/access-control";
import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";
import Stripe "mo:caffeineai-stripe/stripe";
import MixinStripe "mo:caffeineai-stripe/MixinStripe";
import OQL "mo:caffeineai-oql";
import Expose "mo:caffeineai-oql/Expose";
import Entity "mo:caffeineai-oql/Entity";
import NatValue "mo:caffeineai-oql/NatValue";
import IntValue "mo:caffeineai-oql/IntValue";
import FloatValue "mo:caffeineai-oql/FloatValue";
import TextValue "mo:caffeineai-oql/TextValue";
import PrincipalValue "mo:caffeineai-oql/PrincipalValue";
import Common "types/common";
import Tweaks "types/tweaks";
import SpeedTest "types/speedtest";
import Device "types/device";
import Subscription "types/subscription";
import Assistant "types/assistant";
import TweaksApi "mixins/tweaks-api";
import SpeedTestApi "mixins/speedtest-api";
import DeviceApi "mixins/device-api";
import SubscriptionApi "mixins/subscription-api";
import AssistantApi "mixins/assistant-api";
import ApiDocMixin "mixins/api-doc";

actor {
  let accessControlState : AccessControl.AccessControlState;
  let stripeState : Stripe.StripeState;

  let activations : Map.Map<Principal, Map.Map<Common.TweakId, Tweaks.Activation>>;
  let subscriptions : Map.Map<Principal, Subscription.Subscription>;
  let speedTests : Map.Map<Principal, [SpeedTest.SpeedTestResult]>;
  let scans : Map.Map<Principal, [Device.DeviceScan]>;
  let chatHistory : Map.Map<Principal, [Assistant.ChatMessage]>;

  let nextScanId : { var value : Common.ScanId };
  let nextSpeedTestId : { var value : Common.SpeedTestId };
  let nextChatMessageId : { var value : Common.ChatMessageId };

  include MixinAuthorization(accessControlState, null);
  include MixinStripe(accessControlState, stripeState);

  include TweaksApi(accessControlState, activations, subscriptions);
  include SpeedTestApi(accessControlState, speedTests, nextSpeedTestId, transform);
  include DeviceApi(accessControlState, scans, nextScanId);
  include SubscriptionApi(accessControlState, stripeState, subscriptions, transform);
  include AssistantApi(accessControlState, chatHistory, nextChatMessageId, subscriptions, scans, activations);

  include ApiDocMixin();

  // ---- OQL entities -------------------------------------------------------

  // Flattens every user's activation map into one row per (owner, tweak).
  func activationRows() : Iter.Iter<(Principal, Tweaks.Activation)> {
    activations.entries().flatMap(
      func((owner, userActivations)) {
        userActivations.values().map(func(a) = (owner, a));
      }
    );
  };

  // Flattens every user's speed-test history into one row per result.
  func speedTestRows() : Iter.Iter<(Principal, SpeedTest.SpeedTestResult)> {
    speedTests.entries().flatMap(
      func((owner, results)) {
        results.values().map(func(r) = (owner, r));
      }
    );
  };

  // Flattens every user's device-scan history into one row per scan.
  func scanRows() : Iter.Iter<(Principal, Device.DeviceScan)> {
    scans.entries().flatMap(
      func((owner, history)) {
        history.values().map(func(s) = (owner, s));
      }
    );
  };

  // Flattens every user's chat history into one row per message.
  func chatRows() : Iter.Iter<(Principal, Assistant.ChatMessage)> {
    chatHistory.entries().flatMap(
      func((owner, messages)) {
        messages.values().map(func(m) = (owner, m));
      }
    );
  };

  transient let samplePrincipal = Principal.fromText("aaaaa-aa");

  include Expose({
    entities = [
      // Activation rows: each user reads only their own activations.
      OQL.Entity.manual<(Principal, Tweaks.Activation)>(
        "activation",
        activationRows,
        "Activation",
        "owner",
      )
        .sample((samplePrincipal, { tweakId = 0; activatedAt = 0 }))
        .payload("owner", func((owner, _)) = owner)
        .payload("tweakId", func((_, a)) = a.tweakId)
        .payload("activatedAt", func((_, a)) = a.activatedAt)
        .ownedBy("owner")
        .scopedPerUser()
        .build(),
      // Speed-test results: each user reads only their own measurements.
      OQL.Entity.manual<(Principal, SpeedTest.SpeedTestResult)>(
        "speedTest",
        speedTestRows,
        "SpeedTestResult",
        "owner",
      )
        .sample((samplePrincipal, {
          id = 0;
          downloadMbps = 0.0;
          uploadMbps = 0.0;
          latencyMs = 0.0;
          measuredAt = 0;
        }))
        .payload("owner", func((owner, _)) = owner)
        .payload("id", func((_, r)) = r.id)
        .payload("downloadMbps", func((_, r)) = r.downloadMbps)
        .payload("uploadMbps", func((_, r)) = r.uploadMbps)
        .payload("latencyMs", func((_, r)) = r.latencyMs)
        .payload("measuredAt", func((_, r)) = r.measuredAt)
        .ownedBy("owner")
        .scopedPerUser()
        .build(),
      // Device scans: each user reads only their own scans.
      OQL.Entity.manual<(Principal, Device.DeviceScan)>(
        "deviceScan",
        scanRows,
        "DeviceScan",
        "owner",
      )
        .sample((samplePrincipal, {
          id = 0;
          specs = {
            cpuModel = null;
            cpuCores = null;
            ramGb = null;
            gpuModel = null;
            osVersion = null;
            storageGb = null;
            refreshRateHz = null;
          };
          recommendedTweakIds = [];
          scannedAt = 0;
        }))
        .payload("owner", func((owner, _)) = owner)
        .payload("id", func((_, s)) = s.id)
        .payload("cpuModel", func((_, s)) = s.specs.cpuModel)
        .payload("cpuCores", func((_, s)) = s.specs.cpuCores)
        .payload("ramGb", func((_, s)) = s.specs.ramGb)
        .payload("gpuModel", func((_, s)) = s.specs.gpuModel)
        .payload("osVersion", func((_, s)) = s.specs.osVersion)
        .payload("storageGb", func((_, s)) = s.specs.storageGb)
        .payload("refreshRateHz", func((_, s)) = s.specs.refreshRateHz)
        .payload("recommendedTweakIds", func((_, s)) = s.recommendedTweakIds.values().map(func(id) = id.toText()).join(","))
        .payload("scannedAt", func((_, s)) = s.scannedAt)
        .ownedBy("owner")
        .scopedPerUser()
        .build(),
      // Chat messages: each user reads only their own conversation.
      OQL.Entity.manual<(Principal, Assistant.ChatMessage)>(
        "chatMessage",
        chatRows,
        "ChatMessage",
        "owner",
      )
        .sample((samplePrincipal, {
          id = 0;
          role = #user;
          content = "";
          createdAt = 0;
        }))
        .payload("owner", func((owner, _)) = owner)
        .payload("id", func((_, m)) = m.id)
        .payload("role", func((_, m)) = switch (m.role) { case (#user) "user"; case (#assistant) "assistant" })
        .payload("content", func((_, m)) = m.content)
        .payload("createdAt", func((_, m)) = m.createdAt)
        .ownedBy("owner")
        .scopedPerUser()
        .build(),
    ];
  });
};
