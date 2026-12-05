import OBR, { type KeyFilter } from "@owlbear-rodeo/sdk";
import { INITIATIVE_KEY, PLUGIN_ID } from "../constants";
import { tokenFilter } from "../tokenFilter";
import { addToInitiative, removeFromInitiative } from "./store";

export function createInitiativeMenu() {
  const outside: KeyFilter = { key: ["metadata", INITIATIVE_KEY], value: undefined };

  return OBR.contextMenu.create({
    id: `${PLUGIN_ID}/menu/initiative`,
    icons: [
      {
        icon: "/icons/add-initiative.svg",
        label: "Adicionar à iniciativa",
        filter: { every: tokenFilter, some: [outside], roles: ["GM"] },
      },
      {
        icon: "/icons/remove-initiative.svg",
        label: "Remover da iniciativa",
        filter: { every: tokenFilter, roles: ["GM"] },
      },
    ],
    async onClick(context) {
      const ids = context.items.map((item) => item.id);
      const add = context.items.some((item) => item.metadata[INITIATIVE_KEY] === undefined);
      try {
        await (add ? addToInitiative(ids) : removeFromInitiative(ids));
      } catch (error) {
        console.error(error);
        await OBR.notification.show("Não foi possível alterar a iniciativa.", "ERROR");
      }
    },
  });
}
