import Common "common";

module {
  public type TweakCategory = {
    #registry;
    #commandPrompt;
    #service;
    #powerPlan;
    #scheduledTask;
  };

  public type RiskLevel = {
    #safe;
    #moderate;
    #advanced;
  };

  public type Tier = {
    #free;
    #plus;
    #pro;
    #lifetime;
  };

  public type Tweak = {
    id : Common.TweakId;
    name : Text;
    category : TweakCategory;
    command : Text;
    description : Text;
    expectedEffect : Text;
    risk : RiskLevel;
    requiresReboot : Bool;
    minTier : Tier;
  };

  public type Activation = {
    tweakId : Common.TweakId;
    activatedAt : Common.Timestamp;
  };

  public type ActivationAllowance = {
    tier : Tier;
    activationCount : Nat;
    activationLimit : ?Nat; // null = unlimited
    remaining : ?Nat; // null = unlimited
  };
};
