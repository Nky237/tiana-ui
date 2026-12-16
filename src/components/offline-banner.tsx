"use client";

import { WifiOff } from "lucide-react";
import { useSyncExternalStore } from "react";

import { ERROR_MESSAGES } from "@/lib/constants/error-messages";

function subscribe(onChange: () => void) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

/**
 * A banner while the browser is offline. Forms keep what was typed (they never reset on a failed
 * send), so this only tells people why things aren't working. The server always renders "online".
 */
export function OfflineBanner() {
  const online = useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true,
  );
  return (
    <div role="status" aria-live="polite">
      {online ? null : (
        <p className="fixed inset-x-0 bottom-0 z-50 flex items-center justify-center gap-2 bg-foreground px-4 py-3 text-center text-small font-semibold text-background">
          <WifiOff aria-hidden="true" className="size-4 shrink-0" />
          {ERROR_MESSAGES.OFFLINE}
        </p>
      )}
    </div>
  );
}
