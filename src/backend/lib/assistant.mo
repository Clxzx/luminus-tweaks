import { fromEnv } "mo:caffeineai-inference-client/Config";
import ChatApi "mo:caffeineai-inference-client/Apis/ChatApi";
import ChatCompletionRequest "mo:caffeineai-inference-client/Models/ChatCompletionRequest";
import ChatCompletionRequestMessage "mo:caffeineai-inference-client/Models/ChatCompletionRequestMessage";
import ChatCompletionRequestMessageOneOf "mo:caffeineai-inference-client/Models/ChatCompletionRequestMessageOneOf";
import ChatCompletionRequestMessageOneOf2 "mo:caffeineai-inference-client/Models/ChatCompletionRequestMessageOneOf2";
import ChatCompletionRequestMessageOneOf3 "mo:caffeineai-inference-client/Models/ChatCompletionRequestMessageOneOf3";
import Runtime "mo:core/Runtime";
import Assistant "../types/assistant";

module {
  // Sends the conversation to Caffeine Inference and returns the assistant reply.
  // `systemPrompt` carries the caller's device/setup context; `history` is the
  // prior exchange (oldest first) and `prompt` is the new user turn.
  public func reply<system>(systemPrompt : Text, history : [Assistant.ChatMessage], prompt : Text) : async* Text {
    let config = fromEnv<system>();

    let systemMessage = ChatCompletionRequestMessageOneOf.JSON.init({
      content = #string(systemPrompt);
      role = #system_;
    });

    let historyMessages = history.map<Assistant.ChatMessage, ChatCompletionRequestMessage.ChatCompletionRequestMessage>(
      func(m) {
        switch (m.role) {
          case (#user) {
            #user(
              ChatCompletionRequestMessageOneOf2.JSON.init({
                content = #string(m.content);
                role = #user;
              })
            );
          };
          case (#assistant) {
            #assistant(
              {
                ChatCompletionRequestMessageOneOf3.JSON.init({
                  role = #assistant;
                }) with content = ?#string(m.content)
              }
            );
          };
        };
      }
    );

    let userMessage = ChatCompletionRequestMessageOneOf2.JSON.init({
      content = #string(prompt);
      role = #user;
    });

    let messages = historyMessages.concat([
      #user(userMessage)
    ]);

    let req = ChatCompletionRequest.JSON.init({
      messages = [#system_(systemMessage)].concat(messages);
      model = "router";
    });

    let resp = await* ChatApi.createChatCompletion(config, req);
    if (resp.choices.size() == 0) {
      Runtime.trap("Inference returned no choices");
    };
    resp.choices[0].message.content
      ?? Runtime.trap("Inference returned no text content");
  };
};
