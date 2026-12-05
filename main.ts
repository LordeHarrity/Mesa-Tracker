import OBR from "@owlbear-rodeo/sdk";
import { createDeathMenu } from "../death/contextMenu";
import { syncMarkers } from "../death/markers";
import { createInitiativeMenu } from "../initiative/contextMenu";

/**
 * Roda escondido enquanto a sala está aberta: registra os menus de contexto e,
 * no cliente do Mestre, conserta marcadores (após desfazer, troca de imagem etc.).
 */
OBR.onReady(() => {
  createDeathMenu();
  createInitiativeMenu();

  let role: "GM" | "PLAYER" = "PLAYER";
  let timer: number | undefined;
  let queue = Promise.resolve();

  // Espera as alterações assentarem e nunca executa duas correções ao mesmo tempo.
  function scheduleSync() {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      queue = queue
        .then(async () => {
          if (role === "GM" && (await OBR.scene.isReady())) await syncMarkers();
        })
        .catch((error) => console.error(error));
    }, 600);
  }

  OBR.player.getRole().then((value) => {
    role = value;
    scheduleSync();
  });
  OBR.player.onChange((player) => {
    if (player.role !== role) {
      role = player.role;
      scheduleSync();
    }
  });
  OBR.scene.items.onChange(scheduleSync);
  OBR.scene.onReadyChange((ready) => {
    if (ready) scheduleSync();
  });
});
