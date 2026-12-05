/** Prefixo único para não colidir com os metadados de outras extensões. */
export const PLUGIN_ID = "dev.combate.tracker";

export const DEAD_KEY = `${PLUGIN_ID}/dead`;
export const MARKER_KEY = `${PLUGIN_ID}/death-marker`;
export const INITIATIVE_KEY = `${PLUGIN_ID}/initiative`;
export const COMBAT_KEY = `${PLUGIN_ID}/combat`;

/** Arquivo em public/. Substitua o PNG mantendo o mesmo nome. */
export const MARKER_PATH = "/death-marker.png";
/** Tamanho do X em relação ao menor lado do token (0.8 = 80%). */
export const MARKER_COVERAGE = 0.8;

/** Camadas em que um item de imagem é tratado como "token". */
export const TOKEN_LAYERS = ["CHARACTER", "MOUNT", "PROP"] as const;
