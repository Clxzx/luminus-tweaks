import List "mo:core/List";
import Set "mo:core/Set";
import Common "../types/common";
import Device "../types/device";

module {
  // Derives recommended tweak ids from the detected device specs.
  // Only specs the browser actually reported are used; an unavailable spec
  // (null) never triggers a recommendation, so nothing is guessed.
  public func recommend(specs : Device.DeviceSpecs) : [Common.TweakId] {
    let ids = List.empty<Common.TweakId>();

    // Low RAM: background services and memory compression hurt most.
    switch (specs.ramGb) {
      case (?ram) {
        if (ram <= 8) {
          ids.add(11); // Disable Superfetch (SysMain)
          ids.add(18); // Disable Background Apps
          ids.add(22); // Disable Memory Compression
        } else if (ram <= 16) {
          ids.add(18); // Disable Background Apps
        };
      };
      case null {};
    };

    // Few CPU cores: keep every core available and favor the foreground game.
    switch (specs.cpuCores) {
      case (?cores) {
        if (cores <= 4) {
          ids.add(15); // Processor Scheduling for Programs
          ids.add(21); // Disable Core Parking
        };
      };
      case null {};
    };

    // High refresh rate display: latency-sensitive tweaks matter more.
    switch (specs.refreshRateHz) {
      case (?hz) {
        if (hz >= 120) {
          ids.add(10); // Disable Fullscreen Optimizations
          ids.add(4); // Disable Mouse Acceleration
          ids.add(16); // Disable Nagle's Algorithm
        };
      };
      case null {};
    };

    // Small storage: reclaim disk space.
    switch (specs.storageGb) {
      case (?gb) {
        if (gb <= 256) {
          ids.add(20); // Disable Hibernation
          ids.add(24); // Disable Scheduled Defrag Task
        };
      };
      case null {};
    };

    // Integrated GPU: reduce GPU-side background work.
    switch (specs.gpuModel) {
      case (?gpu) {
        let lower = gpu.toLower();
        if (lower.contains(#text "intel") or lower.contains(#text "radeon graphics") or lower.contains(#text "integrated")) {
          ids.add(2); // Disable Game Bar Background Recording
          ids.add(7); // Disable Transparency Effects
          ids.add(8); // Disable Animations in Windows
        };
      };
      case null {};
    };

    // Older Windows builds: telemetry and update services are heavier.
    switch (specs.osVersion) {
      case (?os) {
        let lower = os.toLower();
        if (lower.contains(#text "windows 10")) {
          ids.add(19); // Disable Telemetry Service
          ids.add(14); // Disable Delivery Optimization
        };
      };
      case null {};
    };

    // Always-safe baseline that helps every machine.
    ids.add(1); // Enable Game Mode
    ids.add(3); // Set High Performance Power Plan
    ids.add(9); // Disable Xbox Game DVR

    // De-duplicate while preserving order.
    let seen = Set.empty<Common.TweakId>();
    let out = List.empty<Common.TweakId>();
    for (id in ids.values()) {
      if (not seen.contains(id)) {
        seen.add(id);
        out.add(id);
      };
    };
    out.toArray();
  };
};
