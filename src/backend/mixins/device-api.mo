import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import AccessControl "mo:caffeineai-authorization/access-control";
import Common "../types/common";
import Device "../types/device";
import DeviceLib "../lib/device";

mixin (
  accessControlState : AccessControl.AccessControlState,
  scans : Map.Map<Principal, [Device.DeviceScan]>,
  nextScanId : { var value : Common.ScanId },
) {
  // Stores a device scan (specs detected client-side) and returns recommendations.
  public shared ({ caller }) func submitDeviceScan(specs : Device.DeviceSpecs) : async Device.DeviceScan {
    if (caller.isAnonymous()) {
      Runtime.trap("Sign in to scan your device");
    };
    let scan : Device.DeviceScan = {
      id = nextScanId.value;
      specs;
      recommendedTweakIds = DeviceLib.recommend(specs);
      scannedAt = Time.now();
    };
    nextScanId.value += 1;
    let existing = scans.get(caller) ?? [];
    scans.add(caller, [scan].concat(existing));
    scan;
  };

  // The caller's most recent device scan, if any.
  public query ({ caller }) func getLatestScan() : async ?Device.DeviceScan {
    switch (scans.get(caller)) {
      case (?history) {
        if (history.size() == 0) { null } else { ?history[0] };
      };
      case null { null };
    };
  };
};
