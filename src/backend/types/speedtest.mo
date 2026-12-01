import Common "common";

module {
  public type SpeedTestResult = {
    id : Common.SpeedTestId;
    downloadMbps : Float;
    uploadMbps : Float;
    latencyMs : Float;
    measuredAt : Common.Timestamp;
  };

  public type SpeedTestError = {
    #providerUnavailable : Text;
    #invalidResponse : Text;
  };
};
