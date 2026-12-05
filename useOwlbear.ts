import OBR, { type Item, type Theme } from "@owlbear-rodeo/sdk";
import { useCallback, useEffect, useRef, useState } from "react";
import { DEAD_KEY } from "../constants";
import { INITIAL_COMBAT, type Combat } from "../initiative/combat";
import { readCombat, readParticipants, saveCombat, type Participant } from "../initiative/store";

export function useReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (OBR.isAvailable) OBR.onReady(() => setReady(true));
  }, []);
  return ready;
}

function applyTheme(theme: Theme) {
  const style = document.documentElement.style;
  style.colorScheme = theme.mode === "DARK" ? "dark" : "light";
  style.setProperty("--text", theme.text.primary);
  style.setProperty("--muted", theme.text.secondary);
  style.setProperty("--accent", theme.primary.main);
  style.setProperty("--accent-text", theme.primary.contrastText);
  style.setProperty("--paper", theme.background.paper);
}

export function useRoom(ready: boolean) {
  const [role, setRole] = useState<"GM" | "PLAYER">("PLAYER");
  const [sceneReady, setSceneReady] = useState(false);

  useEffect(() => {
    if (!ready) return;
    OBR.theme.getTheme().then(applyTheme);
    OBR.player.getRole().then(setRole);
    OBR.scene.isReady().then(setSceneReady);
    const stop = [
      OBR.theme.onChange(applyTheme),
      OBR.player.onChange((player) => setRole(player.role)),
      OBR.scene.onReadyChange(setSceneReady),
    ];
    return () => stop.forEach((unsubscribe) => unsubscribe());
  }, [ready]);

  return { role, sceneReady };
}

export function useCombat(sceneReady: boolean) {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [combat, setCombat] = useState<Combat>(INITIAL_COMBAT);
  // Referência sempre atual: cliques rápidos em "próximo" não se perdem.
  const combatRef = useRef(combat);

  const apply = useCallback((value: Combat) => {
    combatRef.current = value;
    setCombat(value);
  }, []);

  useEffect(() => {
    if (!sceneReady) {
      setParticipants([]);
      apply(INITIAL_COMBAT);
      return;
    }
    const onItems = (items: Item[]) => setParticipants(readParticipants(items, DEAD_KEY));
    OBR.scene.items.getItems().then(onItems);
    OBR.scene.getMetadata().then((metadata) => apply(readCombat(metadata)));
    const stop = [
      OBR.scene.items.onChange(onItems),
      OBR.scene.onMetadataChange((metadata) => apply(readCombat(metadata))),
    ];
    return () => stop.forEach((unsubscribe) => unsubscribe());
  }, [sceneReady, apply]);

  const update = useCallback(
    (change: (current: Combat) => Combat) => {
      const value = change(combatRef.current);
      apply(value);
      saveCombat(value).catch((error) => console.error(error));
    },
    [apply],
  );

  return { participants, combat, update };
}
