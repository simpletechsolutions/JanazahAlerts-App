import { router, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { useSession } from "./session";

let prompted = false; // module level: ask once per app run

/** The postcode screen calls this, so closing a deep-linked /postcode doesn't immediately reopen it. */
export function markPostcodePrompted() {
  prompted = true;
}

/** On a tab screen: opens the postcode pop-up the first time it's focused with no saved postcode. */
export function usePostcodePrompt() {
  const { home, homeLoading } = useSession();
  useFocusEffect(
    useCallback(() => {
      if (homeLoading || home || prompted) return;
      prompted = true;
      router.push("/postcode");
    }, [home, homeLoading]),
  );
}
