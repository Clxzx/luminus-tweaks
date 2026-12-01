import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import Common "../types/common";
import Assistant "../types/assistant";
import Device "../types/device";
import Subscription "../types/subscription";
import Tweaks "../types/tweaks";
import TweaksLib "../lib/tweaks";
import AssistantLib "../lib/assistant";

mixin (
  accessControlState : AccessControl.AccessControlState,
  chatHistory : Map.Map<Principal, [Assistant.ChatMessage]>,
  nextChatMessageId : { var value : Common.ChatMessageId },
  subscriptions : Map.Map<Principal, Subscription.Subscription>,
  scans : Map.Map<Principal, [Device.DeviceScan]>,
  activations : Map.Map<Principal, Map.Map<Common.TweakId, Tweaks.Activation>>,
) {
  // The caller's effective tier: their subscription tier when active, else Free.
  func assistantTier(caller : Principal) : Tweaks.Tier {
    switch (subscriptions.get(caller)) {
      case (?sub) {
        switch (sub.status) {
          case (#lifetime) { #lifetime };
          case (#active) {
            switch (sub.renewsAt) {
              case (?renewsAt) {
                if (renewsAt > Time.now()) { sub.tier } else { #free };
              };
              case null { sub.tier };
            };
          };
          case (_) { #free };
        };
      };
      case null { #free };
    };
  };

  // Pro and Lifetime unlock the assistant; Free and Plus do not.
  func assistantUnlocked(tier : Tweaks.Tier) : Bool {
    switch (tier) {
      case (#pro) { true };
      case (#lifetime) { true };
      case (_) { false };
    };
  };

  // Builds the system prompt describing the caller's latest scan and active tweaks.
  func buildSystemPrompt(caller : Principal) : Text {
    var prompt = "You are the built-in AI assistant of a Windows gaming-performance optimizer app. "
      # "Help the user understand their device, their active tweaks and how to improve gaming performance. "
      # "Be concise and practical. Never claim you can execute commands on the user's machine.";

    switch (scans.get(caller)) {
      case (?list) {
        if (list.size() > 0) {
          let scan = list[list.size() - 1];
          let specs = scan.specs;
          prompt #= "\n\nLatest device scan:";
          switch (specs.cpuModel) { case (?v) { prompt #= "\n- CPU: " # v }; case null {} };
          switch (specs.cpuCores) { case (?v) { prompt #= "\n- CPU cores: " # v.toText() }; case null {} };
          switch (specs.ramGb) { case (?v) { prompt #= "\n- RAM: " # v.toText() # " GB" }; case null {} };
          switch (specs.gpuModel) { case (?v) { prompt #= "\n- GPU: " # v }; case null {} };
          switch (specs.osVersion) { case (?v) { prompt #= "\n- OS: " # v }; case null {} };
          switch (specs.storageGb) { case (?v) { prompt #= "\n- Storage: " # v.toText() # " GB" }; case null {} };
          switch (specs.refreshRateHz) { case (?v) { prompt #= "\n- Refresh rate: " # v.toText() # " Hz" }; case null {} };
        };
      };
      case null {};
    };

    let activeNames = switch (activations.get(caller)) {
      case (?map) {
        map.values().filterMap(func(a) {
          switch (TweaksLib.findTweak(a.tweakId)) {
            case (?t) { ?t.name };
            case null { null };
          };
        }).toArray();
      };
      case null { [] };
    };

    if (activeNames.size() > 0) {
      prompt #= "\n\nCurrently active tweaks: " # activeNames.values().join(", ");
    } else {
      prompt #= "\n\nCurrently active tweaks: none";
    };

    prompt;
  };

  // Sends a message to the AI assistant (Pro/Lifetime only) and saves the exchange.
  public shared ({ caller }) func sendAssistantMessage(prompt : Text) : async Assistant.ChatMessage {
    if (not assistantUnlocked(assistantTier(caller))) {
      Runtime.trap("The AI assistant requires a Pro or Lifetime subscription");
    };
    if (prompt.trim(#predicate(func(c) { c == ' ' or c == '\n' or c == '\t' or c == '\r' })).size() == 0) {
      Runtime.trap("Message cannot be empty");
    };

    let history = chatHistory.get(caller) ?? [];
    let systemPrompt = buildSystemPrompt(caller);

    let replyText = try {
      await* AssistantLib.reply<system>(systemPrompt, history, prompt);
    } catch (_) {
      Runtime.trap("The AI assistant could not generate a reply, please try again");
    };

    let now = Time.now();
    let userMsg : Assistant.ChatMessage = {
      id = nextChatMessageId.value;
      role = #user;
      content = prompt;
      createdAt = now;
    };
    nextChatMessageId.value += 1;
    let replyMsg : Assistant.ChatMessage = {
      id = nextChatMessageId.value;
      role = #assistant;
      content = replyText;
      createdAt = now;
    };
    nextChatMessageId.value += 1;

    chatHistory.add(caller, history.concat([userMsg, replyMsg]));
    replyMsg;
  };

  // The caller's saved chat history, oldest first.
  public query ({ caller }) func getChatHistory() : async [Assistant.ChatMessage] {
    chatHistory.get(caller) ?? [];
  };

  // Clears the caller's saved chat history.
  public shared ({ caller }) func clearChatHistory() : async () {
    chatHistory.remove(caller);
  };
};
