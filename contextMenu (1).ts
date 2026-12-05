import OBR, { type KeyFilter } from "@owlbear-rodeo/sdk";
import { DEAD_KEY, PLUGIN_ID } from "../constants";
import { tokenFilter } from "../tokenFilter";
import { isDead, setDead } from "./markers";

export function createDeathMenu() {
  const alive: KeyFilter = { key: ["metadata", DEAD_KEY], value: true, operator: "!=" };
  const dead: KeyFilter = { key: ["metadata", DEAD_KEY], value: true };

  return OBR.contextMenu.create({
    id: `${PLUGIN_ID}/menu/death`,
    // O Owlbear usa o primeiro ícone cujo filtro for atendido.
    icons: [
      {
        icon: "/icons/mark-dead.svg",
        label: "Marcar como morto",
        filter: {
          every: tokenFilter,
          some: [alive],
          permissions: ["UPDATE", "ATTACHMENT_CREATE"],
        },
      },
      {
        icon: "/icons/unmark-dead.svg",
        label: "Desmarcar como morto",
        filter: { every: tokenFilter, some: [dead], permissions: ["UPDATE", "ATTACHMENT_DELETE"] },
      },
    ],
    async onClick(context) {
      try {
        await setDead(context.items, context.items.some((item) => !isDead(item)));
      } catch (error) {
        console.error(error);
        await OBR.notification.show("Não foi possível alterar o marcador de morte.", "ERROR");
      }
    },
  });
}
