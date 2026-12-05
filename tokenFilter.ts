import type { KeyFilter } from "@owlbear-rodeo/sdk";
import { TOKEN_LAYERS } from "./constants";

/** (camada CHARACTER ou MOUNT ou PROP) e item do tipo imagem. */
export const tokenFilter: KeyFilter[] = [
  ...TOKEN_LAYERS.map(
    (layer, index): KeyFilter => ({
      key: "layer",
      value: layer,
      coordinator: index < TOKEN_LAYERS.length - 1 ? "||" : "&&",
    }),
  ),
  { key: "type", value: "IMAGE" },
];
