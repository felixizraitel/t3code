import { useAtomValue } from "@effect/atom-react";
import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from "react";

import { useIsFocused } from "../../lib/screenState.ts";
import { preferencesAtom } from "../../state/preferences.ts";
import {
  type CommandHandler,
  type HardwareKeyboardCommand,
  registerHardwareKeyboardCommand,
  threadJumpHints,
} from "./hardwareKeyboardCommands.logic.ts";

export {
  dispatchHardwareKeyboardCommand,
  getHardwareKeyboardCommandRegistrationVersion,
  getRegisteredHardwareKeyboardCommands,
  nextEnvironmentId,
  subscribeToHardwareKeyboardCommandRegistrations,
  threadJumpHints,
  threadJumpIndex,
  type CommandHandler,
  type HardwareKeyboardCommand,
} from "./hardwareKeyboardCommands.logic.ts";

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
  const { composerEnterBehavior } = useAtomValue(preferencesAtom);
  return held && composerEnterBehavior === "send";
}

/** Registers a hardware keyboard command handler while this screen is focused. */
export function useHardwareKeyboardCommand(
  command: HardwareKeyboardCommand | ReadonlyArray<HardwareKeyboardCommand>,
  handler: CommandHandler,
): void {
  const isFocused = useIsFocused();
  const latestHandler = useRef(handler);
  useLayoutEffect(() => {
    latestHandler.current = handler;
  });

  const commandKey = typeof command === "string" ? command : command.join(",");
  useEffect(() => {
    if (!isFocused || commandKey === "") return;
    const commands = commandKey.split(",") as HardwareKeyboardCommand[];
    return registerHardwareKeyboardCommand(commands, (cmd) => latestHandler.current(cmd));
  }, [commandKey, isFocused]);
}
