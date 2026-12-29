import { useAtomValue } from "@effect/atom-react";
import * as AsyncResult from "effect/reactivity/AsyncResult";
import { useSyncExternalStore } from "react";

import { DEFAULT_COMPOSER_ENTER_BEHAVIOR } from "../../lib/composerEnterBehavior";
import { mobilePreferencesAtom } from "../../state/preferences";
import { threadJumpHints } from "./threadKeyboardShortcuts";

/**
 * Whether Send previews the opposite follow-up action. When Return adds a line, the modifier with
 * Return sends the default action, so the modifier alone must not preview the other one.
 */
export function useFollowUpModifierHeld(): boolean {
  const { modifierHeld } = threadJumpHints;
  const held = useSyncExternalStore(
    modifierHeld.subscribe,
    modifierHeld.getSnapshot,
    modifierHeld.getSnapshot,
  );
  const preferences = useAtomValue(mobilePreferencesAtom);
  const enterBehavior =
    (AsyncResult.isSuccess(preferences) ? preferences.value.composerEnterBehavior : undefined) ??
    DEFAULT_COMPOSER_ENTER_BEHAVIOR;
  return held && enterBehavior === "send";
}
