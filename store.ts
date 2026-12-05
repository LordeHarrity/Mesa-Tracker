import OBR, { isImage, type Item, type Metadata } from "@owlbear-rodeo/sdk";
import { COMBAT_KEY, INITIATIVE_KEY } from "../constants";
import { INITIAL_COMBAT, type Combat, type Entry } from "./combat";

export interface Participant extends Entry {
  name: string;
  imageUrl: string;
  visible: boolean;
  dead: boolean;
}

interface StoredEntry {
  value: number;
  addedAt: number;
}

function readEntry(item: Item): StoredEntry | null {
  const data = item.metadata[INITIATIVE_KEY] as Partial<StoredEntry> | undefined;
  if (typeof data?.value !== "number" || typeof data.addedAt !== "number") return null;
  return { value: data.value, addedAt: data.addedAt };
}

export function readParticipants(items: Item[], deadKey: string): Participant[] {
  const participants: Participant[] = [];
  for (const item of items) {
    const entry = readEntry(item);
    if (!entry || !isImage(item)) continue;
    participants.push({
      ...entry,
      id: item.id,
      name: item.text?.plainText?.trim() || item.name,
      imageUrl: item.image.url,
      visible: item.visible,
      dead: item.metadata[deadKey] === true,
    });
  }
  return participants;
}

export function readCombat(metadata: Metadata): Combat {
  const data = metadata[COMBAT_KEY] as Partial<Combat> | undefined;
  if (typeof data?.round !== "number") return INITIAL_COMBAT;
  return {
    round: data.round,
    activeId: data.activeId ?? null,
    activeKey: data.activeKey ?? null,
  };
}

export const saveCombat = (combat: Combat) =>
  OBR.scene.setMetadata({ [COMBAT_KEY]: combat });

export const setInitiativeValue = (id: string, value: number) =>
  OBR.scene.items.updateItems([id], (drafts) => {
    for (const draft of drafts) {
      const entry = readEntry(draft as Item);
      if (entry) draft.metadata[INITIATIVE_KEY] = { ...entry, value };
    }
  });

export const addToInitiative = (ids: string[]) =>
  OBR.scene.items.updateItems(ids, (drafts) => {
    const now = Date.now();
    drafts.forEach((draft, index) => {
      if (!readEntry(draft as Item)) {
        draft.metadata[INITIATIVE_KEY] = { value: 0, addedAt: now + index };
      }
    });
  });

export const removeFromInitiative = (ids: string[]) =>
  OBR.scene.items.updateItems(ids, (drafts) => {
    for (const draft of drafts) delete draft.metadata[INITIATIVE_KEY];
  });
