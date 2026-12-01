import type { DeviceSpecs } from "@/backend";

/**
 * A single detected spec. `value` is null when the browser cannot read it,
 * and `reason` explains why instead of guessing a number.
 */
export interface SpecReading {
  key: keyof DeviceSpecs;
  label: string;
  value: string | null;
  reason: string | null;
}

export interface DetectedSpecs {
  specs: DeviceSpecs;
  readings: SpecReading[];
}

const UNKNOWN = "Unavailable";

function readCpuCores(): SpecReading {
  const cores = navigator.hardwareConcurrency;
  if (typeof cores === "number" && cores > 0) {
    return {
      key: "cpuCores",
      label: "CPU cores",
      value: `${cores} logical cores`,
      reason: null,
    };
  }
  return {
    key: "cpuCores",
    label: "CPU cores",
    value: null,
    reason: "This browser does not expose the logical core count.",
  };
}

function readRam(): SpecReading {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const gb = nav.deviceMemory;
  if (typeof gb === "number" && gb > 0) {
    return {
      key: "ramGb",
      label: "Memory",
      value: `${gb} GB`,
      reason: null,
    };
  }
  return {
    key: "ramGb",
    label: "Memory",
    value: null,
    reason:
      "Browsers only report a coarse memory estimate, and this one hides it.",
  };
}

function readGpu(): SpecReading {
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl") ?? canvas.getContext("experimental-webgl");
    if (gl && "getExtension" in gl) {
      const context = gl as WebGLRenderingContext;
      const debug = context.getExtension("WEBGL_debug_renderer_info");
      if (debug) {
        const renderer = context.getParameter(debug.UNMASKED_RENDERER_WEBGL) as
          | string
          | null;
        if (renderer) {
          return {
            key: "gpuModel",
            label: "Graphics",
            value: renderer,
            reason: null,
          };
        }
      }
    }
  } catch {
    // Fall through to the unavailable reading below.
  }
  return {
    key: "gpuModel",
    label: "Graphics",
    value: null,
    reason:
      "WebGL renderer details are blocked by this browser or graphics driver.",
  };
}

function readOs(): SpecReading {
  const uaData = (
    navigator as Navigator & {
      userAgentData?: { platform?: string; platformVersion?: string };
    }
  ).userAgentData;
  const ua = navigator.userAgent;

  if (uaData?.platform) {
    const version = uaData.platformVersion
      ? ` ${uaData.platformVersion.split(".")[0]}`
      : "";
    return {
      key: "osVersion",
      label: "Operating system",
      value: `${uaData.platform}${version}`,
      reason: null,
    };
  }

  const windows = ua.match(/Windows NT ([\d.]+)/);
  if (windows) {
    const map: Record<string, string> = {
      "10.0": "Windows 10 / 11",
      "6.3": "Windows 8.1",
      "6.2": "Windows 8",
      "6.1": "Windows 7",
    };
    return {
      key: "osVersion",
      label: "Operating system",
      value: map[windows[1]] ?? `Windows NT ${windows[1]}`,
      reason: null,
    };
  }

  const mac = ua.match(/Mac OS X ([\d_]+)/);
  if (mac) {
    return {
      key: "osVersion",
      label: "Operating system",
      value: `macOS ${mac[1].replace(/_/g, ".")}`,
      reason: null,
    };
  }

  if (/Android/.test(ua)) {
    return {
      key: "osVersion",
      label: "Operating system",
      value: "Android",
      reason: null,
    };
  }
  if (/Linux/.test(ua)) {
    return {
      key: "osVersion",
      label: "Operating system",
      value: "Linux",
      reason: null,
    };
  }

  return {
    key: "osVersion",
    label: "Operating system",
    value: null,
    reason: "The browser did not identify the operating system.",
  };
}

async function readStorage(): Promise<SpecReading> {
  try {
    if (navigator.storage?.estimate) {
      const { quota } = await navigator.storage.estimate();
      if (typeof quota === "number" && quota > 0) {
        const gb = Math.round(quota / 1024 ** 3);
        return {
          key: "storageGb",
          label: "Storage",
          value: `${gb} GB available`,
          reason: null,
        };
      }
    }
  } catch {
    // Fall through to the unavailable reading below.
  }
  return {
    key: "storageGb",
    label: "Storage",
    value: null,
    reason: "The browser did not expose a storage quota estimate.",
  };
}

function readRefreshRate(): SpecReading {
  const screenWithRate = screen as Screen & { refreshRate?: number };
  if (
    typeof screenWithRate.refreshRate === "number" &&
    screenWithRate.refreshRate > 0
  ) {
    return {
      key: "refreshRateHz",
      label: "Display refresh",
      value: `${Math.round(screenWithRate.refreshRate)} Hz`,
      reason: null,
    };
  }
  return {
    key: "refreshRateHz",
    label: "Display refresh",
    value: null,
    reason:
      "Refresh rate is not exposed by this browser, so it cannot be measured.",
  };
}

function readCpuModel(): SpecReading {
  return {
    key: "cpuModel",
    label: "CPU model",
    value: null,
    reason:
      "Browsers hide the CPU model name for privacy; only the core count is readable.",
  };
}

function toBigInt(value: string | null, pattern: RegExp): bigint | undefined {
  if (!value) return undefined;
  const match = value.match(pattern);
  if (!match) return undefined;
  const parsed = Number.parseInt(match[1], 10);
  return Number.isFinite(parsed) ? BigInt(parsed) : undefined;
}

/** Reads every spec the browser can expose, marking the rest unavailable. */
export async function detectDeviceSpecs(): Promise<DetectedSpecs> {
  const readings: SpecReading[] = [
    readCpuModel(),
    readCpuCores(),
    readRam(),
    readGpu(),
    readOs(),
    await readStorage(),
    readRefreshRate(),
  ];

  const byKey = new Map(readings.map((r) => [r.key, r]));
  const specs: DeviceSpecs = {
    cpuModel: byKey.get("cpuModel")?.value ?? undefined,
    cpuCores: toBigInt(byKey.get("cpuCores")?.value ?? null, /(\d+)/),
    ramGb: toBigInt(byKey.get("ramGb")?.value ?? null, /(\d+)/),
    gpuModel: byKey.get("gpuModel")?.value ?? undefined,
    osVersion: byKey.get("osVersion")?.value ?? undefined,
    storageGb: toBigInt(byKey.get("storageGb")?.value ?? null, /(\d+)/),
    refreshRateHz: toBigInt(byKey.get("refreshRateHz")?.value ?? null, /(\d+)/),
  };

  return { specs, readings };
}

export { UNKNOWN };
