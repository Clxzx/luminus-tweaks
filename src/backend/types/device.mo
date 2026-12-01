import Common "common";

module {
  public type DeviceSpecs = {
    cpuModel : ?Text;
    cpuCores : ?Nat;
    ramGb : ?Nat;
    gpuModel : ?Text;
    osVersion : ?Text;
    storageGb : ?Nat;
    refreshRateHz : ?Nat;
  };

  public type DeviceScan = {
    id : Common.ScanId;
    specs : DeviceSpecs;
    recommendedTweakIds : [Common.TweakId];
    scannedAt : Common.Timestamp;
  };
};
