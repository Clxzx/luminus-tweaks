import Common "common";

module {
  public type ChatRole = {
    #user;
    #assistant;
  };

  public type ChatMessage = {
    id : Common.ChatMessageId;
    role : ChatRole;
    content : Text;
    createdAt : Common.Timestamp;
  };

  public type AssistantError = {
    #tierRequired;
    #emptyMessage;
    #inferenceFailed : Text;
  };
};
