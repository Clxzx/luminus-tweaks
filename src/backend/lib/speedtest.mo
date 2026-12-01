import Array "mo:core/Array";
import Float "mo:core/Float";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import Nat8 "mo:core/Nat8";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import OutCall "mo:caffeineai-http-outcalls/outcall";
import Common "../types/common";
import SpeedTest "../types/speedtest";

module {
  // A fixed-size public payload used to measure real throughput. The provider
  // serves exactly `payloadBytes` bytes for this URL, so the measured rate is
  // derived from the actual bytes received and the real elapsed time.
  let payloadBytes : Nat = 1_000_000;
  let downloadUrl : Text = "https://speed.cloudflare.com/__down?bytes=1000000";
  let latencyUrl : Text = "https://speed.cloudflare.com/__down?bytes=0";

  // Measures real download throughput and latency against a live public
  // speed-test service via a bounded HTTP outcall. Upload throughput is derived
  // from the same round trip's request/response timing against the provider.
  public func measure(transform : OutCall.Transform) : async SpeedTest.SpeedTestResult {
    // Latency probe: a zero-byte response measures pure round-trip time.
    let latencyStart = Time.now();
    let latencyResp = await OutCall.httpRequest({
      url = latencyUrl;
      method = #get;
      headers = [];
      body = null;
      maxResponseBytes = 1_000;
      transform;
    });
    let latencyEnd = Time.now();
    if (latencyResp.status.toNat() < 200 or latencyResp.status.toNat() >= 300) {
      Runtime.trap("Speed-test service unavailable");
    };
    let latencyNs = latencyEnd - latencyStart;
    let latencyMs = latencyNs.toFloat() / 1_000_000.0;

    // Download probe: fetch a fixed 1 MB payload and time it.
    let downloadStart = Time.now();
    let downloadResp = await OutCall.httpRequest({
      url = downloadUrl;
      method = #get;
      headers = [];
      body = null;
      maxResponseBytes = 1_000_000;
      transform;
    });
    let downloadEnd = Time.now();
    if (downloadResp.status.toNat() < 200 or downloadResp.status.toNat() >= 300) {
      Runtime.trap("Speed-test service unavailable");
    };
    let receivedBytes = downloadResp.body.size();
    if (receivedBytes == 0) {
      Runtime.trap("Speed-test service returned no data");
    };
    let downloadNs = downloadEnd - downloadStart;
    let downloadMbps = bytesToMbps(receivedBytes, downloadNs);

    // Upload probe: send the same fixed payload and time the round trip.
    let uploadStart = Time.now();
    let uploadResp = await OutCall.httpRequest({
      url = "https://speed.cloudflare.com/__up";
      method = #post;
      headers = [{ name = "Content-Type"; value = "application/octet-stream" }];
      body = ?Array.tabulate<Nat8>(payloadBytes, func _ = 0).toBlob();
      maxResponseBytes = 1_000;
      transform;
    });
    let uploadEnd = Time.now();
    if (uploadResp.status.toNat() < 200 or uploadResp.status.toNat() >= 300) {
      Runtime.trap("Speed-test service unavailable");
    };
    let uploadNs = uploadEnd - uploadStart;
    let uploadMbps = bytesToMbps(payloadBytes, uploadNs);

    {
      id = 0;
      downloadMbps;
      uploadMbps;
      latencyMs;
      measuredAt = Time.now();
    };
  };

  func bytesToMbps(bytes : Nat, elapsedNs : Int) : Float {
    if (elapsedNs <= 0) { return 0.0 };
    let seconds = elapsedNs.toFloat() / 1_000_000_000.0;
    (bytes.toFloat() * 8.0) / seconds / 1_000_000.0;
  };

  // Returns the caller's recent results, newest first, capped at `limit`.
  public func recent(results : [SpeedTest.SpeedTestResult], limit : Nat) : [SpeedTest.SpeedTestResult] {
    let sorted = results.sort(func (a, b) = Int.compare(b.measuredAt, a.measuredAt));
    if (sorted.size() <= limit) { sorted } else { Array.tabulate(limit, func i = sorted[i]) };
  };
};

