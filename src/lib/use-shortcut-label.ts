"use client";

import * as React from "react";

const emptySubscribe = () => () => {};

function getClientShortcutLabel(): string {
  if (typeof navigator === "undefined") return "Ctrl+K";
  const platform =
    (navigator as Navigator & { userAgentData?: { platform?: string } })
      .userAgentData?.platform ||
    navigator.platform ||
    navigator.userAgent;
  return /mac|iphone|ipad|ipod/i.test(platform) ? "Cmd+K" : "Ctrl+K";
}

export function useShortcutLabel(): string {
  return React.useSyncExternalStore(
    emptySubscribe,
    getClientShortcutLabel,
    () => "Ctrl+K"
  );
}
