import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import OutCall "mo:caffeineai-http-outcalls/outcall";
import Common "../types/common";
import SpeedTest "../types/speedtest";
import SpeedTestLib "../lib/speedtest";

mixin (
  accessControlState : AccessControl.AccessControlState,
  speedTests : Map.Map<Principal, [SpeedTest.SpeedTestResult]>,
  nextSpeedTestId : { var value : Common.SpeedTestId },
  transform : OutCall.Transform,
) {
  // Runs a real speed test and stores the result for the caller.
  public shared ({ caller }) func runSpeedTest() : async SpeedTest.SpeedTestResult {
    if (caller.isAnonymous()) {
      Runtime.trap("Sign in to run a speed test");
    };
    let measured = await SpeedTestLib.measure(transform);
    let result : SpeedTest.SpeedTestResult = {
      id = nextSpeedTestId.value;
      downloadMbps = measured.downloadMbps;
      uploadMbps = measured.uploadMbps;
      latencyMs = measured.latencyMs;
      measuredAt = measured.measuredAt;
    };
    nextSpeedTestId.value += 1;
    let existing = speedTests.get(caller) ?? [];
    speedTests.add(caller, [result].concat(existing));
    result;
  };

  // The caller's recent speed-test results, newest first.
  public query ({ caller }) func getSpeedTestHistory(limit : Nat) : async [SpeedTest.SpeedTestResult] {
    let history = speedTests.get(caller) ?? [];
    SpeedTestLib.recent(history, limit);
  };
};
