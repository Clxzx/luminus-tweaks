import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface ActivationAllowance {
    tier: Tier;
    activationCount: bigint;
    activationLimit?: bigint;
    remaining?: bigint;
}
export interface Cell {
    value: Value;
    name: string;
}
export interface ChatMessage {
    id: ChatMessageId;
    content: string;
    createdAt: Timestamp;
    role: ChatRole;
}
export type ChatMessageId = bigint;
export interface CheckoutRequest {
    cancelUrl: string;
    tier: Tier;
    successUrl: string;
}
export interface CheckoutSession {
    url: string;
    sessionId: string;
}
export interface DeviceScan {
    id: ScanId;
    scannedAt: Timestamp;
    specs: DeviceSpecs;
    recommendedTweakIds: Array<TweakId>;
}
export interface DeviceSpecs {
    storageGb?: bigint;
    osVersion?: string;
    gpuModel?: string;
    cpuModel?: string;
    refreshRateHz?: bigint;
    ramGb?: bigint;
    cpuCores?: bigint;
}
export type Error_ = {
    __kind__: "FrontendOriginsNotConfigured";
    FrontendOriginsNotConfigured: null;
} | {
    __kind__: "MixedSsoSources";
    MixedSsoSources: {
        otherKeys: Array<string>;
        ssoKeys: Array<string>;
    };
} | {
    __kind__: "Stale";
    Stale: {
        ageNs: bigint;
    };
} | {
    __kind__: "MalformedCandid";
    MalformedCandid: null;
} | {
    __kind__: "AmbiguousAttribute";
    AmbiguousAttribute: {
        field: string;
        sources: Array<string>;
    };
} | {
    __kind__: "NoAttributes";
    NoAttributes: null;
} | {
    __kind__: "UnknownNonce";
    UnknownNonce: null;
} | {
    __kind__: "UntrustedSsoSource";
    UntrustedSsoSource: {
        domain: string;
    };
} | {
    __kind__: "MissingField";
    MissingField: string;
} | {
    __kind__: "FrontendOriginMismatch";
    FrontendOriginMismatch: {
        got: string;
        expected: Array<string>;
    };
};
export interface HttpHeader {
    value: string;
    name: string;
}
export interface HttpRequestResult {
    status: bigint;
    body: Uint8Array;
    headers: Array<HttpHeader>;
}
export interface Result {
    hasMore: boolean;
    rows: Array<Array<Cell>>;
}
export type Result__1 = {
    __kind__: "ok";
    ok: null;
} | {
    __kind__: "err";
    err: Error_;
};
export type ScanId = bigint;
export interface ShoppingItem {
    productName: string;
    currency: string;
    quantity: bigint;
    priceInCents: bigint;
    productDescription: string;
}
export type SpeedTestId = bigint;
export interface SpeedTestResult {
    id: SpeedTestId;
    measuredAt: Timestamp;
    downloadMbps: number;
    latencyMs: number;
    uploadMbps: number;
}
export interface StripeConfiguration {
    allowedCountries: Array<string>;
    secretKey: string;
}
export type StripeSessionStatus = {
    __kind__: "completed";
    completed: {
        userPrincipal?: string;
        response: string;
    };
} | {
    __kind__: "failed";
    failed: {
        error: string;
    };
};
export interface Subscription {
    status: SubscriptionStatus;
    startedAt?: Timestamp;
    tier: Tier;
    renewsAt?: Timestamp;
}
export type Timestamp = bigint;
export interface TransformationInput {
    context: Uint8Array;
    response: HttpRequestResult;
}
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<HttpHeader>;
}
export interface Tweak {
    id: TweakId;
    minTier: Tier;
    name: string;
    risk: RiskLevel;
    description: string;
    requiresReboot: boolean;
    expectedEffect: string;
    command: string;
    category: TweakCategory;
}
export type TweakId = bigint;
export type Value = {
    __kind__: "int";
    int: bigint;
} | {
    __kind__: "nat";
    nat: bigint;
} | {
    __kind__: "float";
    float: number;
} | {
    __kind__: "bool";
    bool: boolean;
} | {
    __kind__: "null";
    null: null;
} | {
    __kind__: "text";
    text: string;
};
export enum ChatRole {
    user = "user",
    assistant = "assistant"
}
export enum RiskLevel {
    advanced = "advanced",
    safe = "safe",
    moderate = "moderate"
}
export enum SubscriptionStatus {
    active = "active",
    expired = "expired",
    none = "none",
    lifetime = "lifetime"
}
export enum Tier {
    pro = "pro",
    free = "free",
    plus = "plus",
    lifetime = "lifetime"
}
export enum TweakCategory {
    service = "service",
    scheduledTask = "scheduledTask",
    powerPlan = "powerPlan",
    registry = "registry",
    commandPrompt = "commandPrompt"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    activateTweak(tweakId: TweakId): Promise<ActivationAllowance>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    clearChatHistory(): Promise<void>;
    confirmTierCheckout(sessionId: string): Promise<Subscription>;
    createCheckoutSession(items: Array<ShoppingItem>, successUrl: string, cancelUrl: string): Promise<string>;
    createTierCheckout(request: CheckoutRequest): Promise<CheckoutSession>;
    deactivateTweak(tweakId: TweakId): Promise<ActivationAllowance>;
    execute(qJson: string): Promise<Result>;
    getActivationAllowance(): Promise<ActivationAllowance>;
    getActivations(): Promise<Array<TweakId>>;
    getApiDoc(): Promise<string>;
    getCallerUserRole(): Promise<UserRole>;
    getChatHistory(): Promise<Array<ChatMessage>>;
    getLatestScan(): Promise<DeviceScan | null>;
    getSpeedTestHistory(limit: bigint): Promise<Array<SpeedTestResult>>;
    getStripeSessionStatus(sessionId: string): Promise<StripeSessionStatus>;
    getSubscription(): Promise<Subscription>;
    isCallerAdmin(): Promise<boolean>;
    isStripeConfigured(): Promise<boolean>;
    listTweaks(): Promise<Array<Tweak>>;
    runSpeedTest(): Promise<SpeedTestResult>;
    schema(): Promise<string>;
    sendAssistantMessage(prompt: string): Promise<ChatMessage>;
    setStripeConfiguration(config: StripeConfiguration): Promise<void>;
    submitDeviceScan(specs: DeviceSpecs): Promise<DeviceScan>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
}
