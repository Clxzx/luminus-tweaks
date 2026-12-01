import Common "../types/common";
import Tweaks "../types/tweaks";

module {
  // The full static catalog of real Windows gaming-performance tweaks.
  let catalogData : [Tweaks.Tweak] = [
    // ---- Free tier: safe tweaks ----
    {
      id = 1;
      name = "Enable Game Mode";
      category = #registry;
      command = "reg add \"HKCU\\Software\\Microsoft\\GameBar\" /v AllowAutoGameMode /t REG_DWORD /d 1 /f";
      description = "Turns on Windows Game Mode, which prioritizes your game's CPU and GPU resources while it runs.";
      expectedEffect = "Fewer background interruptions and steadier frame times during gameplay.";
      risk = #safe;
      requiresReboot = false;
      minTier = #free;
    },
    {
      id = 2;
      name = "Disable Game Bar Background Recording";
      category = #registry;
      command = "reg add \"HKCU\\System\\GameConfigStore\" /v GameDVR_Enabled /t REG_DWORD /d 0 /f";
      description = "Stops the Xbox Game Bar from continuously recording gameplay in the background.";
      expectedEffect = "Recovers a few percent of GPU and disk throughput for the game itself.";
      risk = #safe;
      requiresReboot = true;
      minTier = #free;
    },
    {
      id = 3;
      name = "Set High Performance Power Plan";
      category = #powerPlan;
      command = "powercfg /setactive 8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c";
      description = "Switches Windows to the High Performance power plan so the CPU never downclocks.";
      expectedEffect = "Higher sustained clocks and more consistent frame rates.";
      risk = #safe;
      requiresReboot = false;
      minTier = #free;
    },
    {
      id = 4;
      name = "Disable Mouse Acceleration";
      category = #registry;
      command = "reg add \"HKCU\\Control Panel\\Mouse\" /v MouseSpeed /t REG_SZ /d 0 /f";
      description = "Removes Windows pointer acceleration so mouse movement maps 1:1 to the cursor.";
      expectedEffect = "More predictable aim and consistent muscle memory in shooters.";
      risk = #safe;
      requiresReboot = false;
      minTier = #free;
    },
    {
      id = 5;
      name = "Disable Sticky Keys Shortcut";
      category = #registry;
      command = "reg add \"HKCU\\Control Panel\\Accessibility\\StickyKeys\" /v Flags /t REG_SZ /d 506 /f";
      description = "Stops the Sticky Keys prompt from popping up when you tap Shift repeatedly.";
      expectedEffect = "No accidental overlay interrupting fast keyboard input.";
      risk = #safe;
      requiresReboot = false;
      minTier = #free;
    },
    {
      id = 6;
      name = "Disable Windows Tips and Suggestions";
      category = #registry;
      command = "reg add \"HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\ContentDeliveryManager\" /v SubscribedContent-338389Enabled /t REG_DWORD /d 0 /f";
      description = "Turns off Windows suggestion pop-ups and tips that appear during use.";
      expectedEffect = "Fewer background notifications and less distraction.";
      risk = #safe;
      requiresReboot = false;
      minTier = #free;
    },
    {
      id = 7;
      name = "Disable Transparency Effects";
      category = #registry;
      command = "reg add \"HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Themes\\Personalize\" /v EnableTransparency /t REG_DWORD /d 0 /f";
      description = "Turns off the translucent blur effects used by the Windows shell.";
      expectedEffect = "Slightly lower GPU load when the desktop is visible.";
      risk = #safe;
      requiresReboot = false;
      minTier = #free;
    },
    {
      id = 8;
      name = "Disable Animations in Windows";
      category = #registry;
      command = "reg add \"HKCU\\Control Panel\\Desktop\" /v UserPreferencesMask /t REG_BINARY /d 9012038010000000 /f";
      description = "Reduces window and menu animations across the Windows shell.";
      expectedEffect = "Snappier UI response and a little less GPU work.";
      risk = #safe;
      requiresReboot = true;
      minTier = #free;
    },
    {
      id = 9;
      name = "Disable Xbox Game DVR";
      category = #registry;
      command = "reg add \"HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\GameDVR\" /v AllowGameDVR /t REG_DWORD /d 0 /f";
      description = "Disables the Game DVR capture feature system-wide via policy.";
      expectedEffect = "Frees GPU encoding resources for the running game.";
      risk = #safe;
      requiresReboot = true;
      minTier = #free;
    },
    {
      id = 10;
      name = "Disable Fullscreen Optimizations";
      category = #registry;
      command = "reg add \"HKCU\\System\\GameConfigStore\" /v GameDVR_FSEBehaviorMode /t REG_DWORD /d 2 /f";
      description = "Forces true exclusive fullscreen instead of borderless fullscreen optimizations.";
      expectedEffect = "Lower input latency and more direct GPU presentation.";
      risk = #safe;
      requiresReboot = true;
      minTier = #free;
    },
    // ---- Plus tier: moderate tweaks ----
    {
      id = 11;
      name = "Disable Superfetch (SysMain)";
      category = #service;
      command = "sc config SysMain start= disabled && sc stop SysMain";
      description = "Stops the SysMain service that preloads apps into RAM, which can compete with games on SSDs.";
      expectedEffect = "Less background disk and memory activity during play.";
      risk = #moderate;
      requiresReboot = true;
      minTier = #plus;
    },
    {
      id = 12;
      name = "Disable Windows Search Indexing";
      category = #service;
      command = "sc config WSearch start= disabled && sc stop WSearch";
      description = "Stops the Windows Search indexer from scanning files in the background.";
      expectedEffect = "Reduces disk and CPU spikes while gaming.";
      risk = #moderate;
      requiresReboot = true;
      minTier = #plus;
    },
    {
      id = 13;
      name = "Disable Print Spooler";
      category = #service;
      command = "sc config Spooler start= disabled && sc stop Spooler";
      description = "Stops the print spooler service, which is unnecessary on a gaming PC.";
      expectedEffect = "One less background service using memory and CPU.";
      risk = #moderate;
      requiresReboot = true;
      minTier = #plus;
    },
    {
      id = 14;
      name = "Disable Windows Update Delivery Optimization";
      category = #service;
      command = "sc config DoSvc start= disabled";
      description = "Stops the Delivery Optimization service that shares update data with other PCs.";
      expectedEffect = "Less background network and disk usage.";
      risk = #moderate;
      requiresReboot = true;
      minTier = #plus;
    },
    {
      id = 15;
      name = "Set Processor Scheduling for Programs";
      category = #registry;
      command = "reg add \"HKLM\\SYSTEM\\CurrentControlSet\\Control\\PriorityControl\" /v Win32PrioritySeparation /t REG_DWORD /d 38 /f";
      description = "Tells Windows to favor foreground programs over background services for CPU time.";
      expectedEffect = "The active game gets a larger share of CPU scheduling.";
      risk = #moderate;
      requiresReboot = true;
      minTier = #plus;
    },
    {
      id = 16;
      name = "Disable Nagle's Algorithm";
      category = #registry;
      command = "reg add \"HKLM\\SYSTEM\\CurrentControlSet\\Services\\Tcpip\\Parameters\\Interfaces\" /v TcpAckFrequency /t REG_DWORD /d 1 /f";
      description = "Reduces TCP packet batching so small game packets are sent immediately.";
      expectedEffect = "Lower network latency in online games.";
      risk = #moderate;
      requiresReboot = true;
      minTier = #plus;
    },
    {
      id = 17;
      name = "Disable Windows Defender Real-Time Scan During Play";
      category = #registry;
      command = "reg add \"HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows Defender\\Real-Time Protection\" /v DisableRealtimeMonitoring /t REG_DWORD /d 1 /f";
      description = "Turns off real-time antivirus scanning, which can cause frame hitches.";
      expectedEffect = "Fewer disk-scan stutters while gaming.";
      risk = #moderate;
      requiresReboot = true;
      minTier = #plus;
    },
    {
      id = 18;
      name = "Disable Background Apps";
      category = #registry;
      command = "reg add \"HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\BackgroundAccessApplications\" /v GlobalUserDisabled /t REG_DWORD /d 1 /f";
      description = "Stops Store apps from running and updating in the background.";
      expectedEffect = "More free RAM and CPU for the game.";
      risk = #moderate;
      requiresReboot = true;
      minTier = #plus;
    },
    {
      id = 19;
      name = "Disable Telemetry Service";
      category = #service;
      command = "sc config DiagTrack start= disabled && sc stop DiagTrack";
      description = "Stops the Connected User Experiences and Telemetry service.";
      expectedEffect = "Less background CPU, disk and network activity.";
      risk = #moderate;
      requiresReboot = true;
      minTier = #plus;
    },
    {
      id = 20;
      name = "Disable Hibernation";
      category = #commandPrompt;
      command = "powercfg /hibernate off";
      description = "Turns off hibernation and removes the large hiberfil.sys file.";
      expectedEffect = "Frees several gigabytes of disk space.";
      risk = #moderate;
      requiresReboot = true;
      minTier = #plus;
    },
    // ---- Pro / Lifetime tier: advanced tweaks ----
    {
      id = 21;
      name = "Disable Core Parking";
      category = #registry;
      command = "reg add \"HKLM\\SYSTEM\\CurrentControlSet\\Control\\Power\\PowerSettings\\54533251-82be-4824-96c1-47b60b740d00\\0cc5b647-c1df-4637-891a-dec35c318583\" /v ValueMax /t REG_DWORD /d 0 /f";
      description = "Prevents Windows from parking CPU cores so all cores stay available.";
      expectedEffect = "More consistent multi-core performance in CPU-heavy games.";
      risk = #advanced;
      requiresReboot = true;
      minTier = #pro;
    },
    {
      id = 22;
      name = "Disable Memory Compression";
      category = #commandPrompt;
      command = "Disable-MMAgent -mc";
      description = "Turns off Windows memory compression, which can add CPU overhead.";
      expectedEffect = "Lower CPU usage at the cost of slightly higher RAM use.";
      risk = #advanced;
      requiresReboot = true;
      minTier = #pro;
    },
    {
      id = 23;
      name = "Disable Windows Error Reporting";
      category = #service;
      command = "sc config WerSvc start= disabled && sc stop WerSvc";
      description = "Stops the Windows Error Reporting service from collecting crash data.";
      expectedEffect = "No background crash-report uploads during play.";
      risk = #advanced;
      requiresReboot = true;
      minTier = #pro;
    },
    {
      id = 24;
      name = "Disable Scheduled Defrag Task";
      category = #scheduledTask;
      command = "schtasks /Change /TN \"Microsoft\\Windows\\Defrag\\ScheduledDefrag\" /Disable";
      description = "Disables the scheduled disk defragmentation task that can run mid-game.";
      expectedEffect = "No surprise disk-heavy maintenance during play.";
      risk = #advanced;
      requiresReboot = false;
      minTier = #pro;
    },
  ];

  // Returns the full static catalog of real Windows gaming-performance tweaks.
  public func catalog() : [Tweaks.Tweak] {
    catalogData;
  };

  // Looks up a single tweak by id.
  public func findTweak(id : Common.TweakId) : ?Tweaks.Tweak {
    catalogData.find(func t = t.id == id);
  };

  // Whether a tier unlocks a tweak given its minimum tier.
  public func tierUnlocks(tier : Tweaks.Tier, minTier : Tweaks.Tier) : Bool {
    rank(tier) >= rank(minTier);
  };

  // Activation cap for a tier: Free = 10, all paid tiers = unlimited.
  public func activationLimit(tier : Tweaks.Tier) : ?Nat {
    switch (tier) {
      case (#free) { ?10 };
      case (_) { null };
    };
  };

  func rank(tier : Tweaks.Tier) : Nat {
    switch (tier) {
      case (#free) { 0 };
      case (#plus) { 1 };
      case (#pro) { 2 };
      case (#lifetime) { 3 };
    };
  };
};
