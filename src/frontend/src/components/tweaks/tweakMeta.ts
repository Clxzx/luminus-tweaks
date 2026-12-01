import { RiskLevel, TweakCategory } from "@/backend";

export const CATEGORY_LABEL: Record<TweakCategory, string> = {
  [TweakCategory.registry]: "Registry",
  [TweakCategory.commandPrompt]: "Command Prompt",
  [TweakCategory.service]: "Service",
  [TweakCategory.powerPlan]: "Power Plan",
  [TweakCategory.scheduledTask]: "Scheduled Task",
};

export const CATEGORY_ORDER: TweakCategory[] = [
  TweakCategory.registry,
  TweakCategory.commandPrompt,
  TweakCategory.service,
  TweakCategory.powerPlan,
  TweakCategory.scheduledTask,
];

export const RISK_LABEL: Record<RiskLevel, string> = {
  [RiskLevel.safe]: "Safe",
  [RiskLevel.moderate]: "Moderate",
  [RiskLevel.advanced]: "Advanced",
};

export const RISK_STYLE: Record<RiskLevel, string> = {
  [RiskLevel.safe]: "border-success/40 bg-success/10 text-success",
  [RiskLevel.moderate]: "border-warning/40 bg-warning/10 text-warning",
  [RiskLevel.advanced]:
    "border-destructive/40 bg-destructive/10 text-destructive",
};

export function isTweakCategory(value: string): value is TweakCategory {
  return (CATEGORY_ORDER as string[]).includes(value);
}
