import OBR, { buildImage, isImage, type Image, type Item } from "@owlbear-rodeo/sdk";
import { DEAD_KEY, MARKER_COVERAGE, MARKER_KEY, MARKER_PATH } from "../constants";
import { markerPlacement, markerSignature, type MarkerSource } from "./geometry";
import { planMarkers } from "./plan";

let sourcePromise: Promise<MarkerSource> | undefined;

/** Lê as dimensões reais do PNG, assim qualquer imagem funciona sem editar o código. */
function loadMarkerSource(): Promise<MarkerSource> {
  sourcePromise ??= new Promise<MarkerSource>((resolve, reject) => {
    const url = new URL(MARKER_PATH, window.location.origin).href;
    const image = new window.Image();
    image.onload = () =>
      resolve({ url, width: image.naturalWidth, height: image.naturalHeight });
    image.onerror = () => {
      sourcePromise = undefined;
      reject(new Error(`Não foi possível carregar ${url}`));
    };
    image.src = url;
  });
  return sourcePromise;
}

export const isDead = (item: Item) => item.metadata[DEAD_KEY] === true;

const isMarker = (item: Item) => item.metadata[MARKER_KEY] !== undefined;

const signatureOf = (item: Item): string =>
  (item.metadata[MARKER_KEY] as { signature?: string } | undefined)?.signature ?? "";

function buildMarker(token: Image, source: MarkerSource, sceneDpi: number) {
  const placement = markerPlacement(token, source, sceneDpi, MARKER_COVERAGE);
  return (
    buildImage({ ...source, mime: "image/png" }, placement.grid)
      .name("Marcador de morte")
      .position(placement.position)
      .rotation(placement.rotation)
      .scale(placement.scale)
      .attachedTo(token.id)
      .layer("ATTACHMENT")
      .locked(true)
      .disableHit(true)
      .visible(token.visible)
      // O marcador continua travado mesmo que o token esteja destravado.
      .disableAttachmentBehavior(["LOCKED"])
      .metadata({
        [MARKER_KEY]: { signature: markerSignature(token, source, MARKER_COVERAGE) },
      })
      .build()
  );
}

/**
 * Faz os marcadores da cena corresponderem aos tokens mortos.
 * Com `onlyIds`, mexe apenas nesses tokens.
 */
export async function syncMarkers(onlyIds?: string[]) {
  const [items, sceneDpi, source] = await Promise.all([
    OBR.scene.items.getItems(),
    OBR.scene.grid.getDpi(),
    loadMarkerSource(),
  ]);
  const inScope = (id: string | undefined) =>
    !onlyIds || (id !== undefined && onlyIds.includes(id));

  const dead = items.filter(
    (item): item is Image => isImage(item) && isDead(item) && inScope(item.id),
  );
  const markers = items.filter((item) => isMarker(item) && inScope(item.attachedTo));

  const plan = planMarkers(
    dead.map((token) => ({
      id: token.id,
      signature: markerSignature(token, source, MARKER_COVERAGE),
    })),
    markers.map((marker) => ({
      id: marker.id,
      parentId: marker.attachedTo,
      signature: signatureOf(marker),
    })),
  );

  if (plan.remove.length > 0) await OBR.scene.items.deleteItems(plan.remove);
  const create = dead.filter((token) => plan.create.includes(token.id));
  if (create.length > 0) {
    await OBR.scene.items.addItems(
      create.map((token) => buildMarker(token, source, sceneDpi)),
    );
  }
}

export async function setDead(tokens: Item[], dead: boolean) {
  const ids = tokens.map((token) => token.id);
  const write = (value: boolean) =>
    OBR.scene.items.updateItems(ids, (drafts) => {
      for (const draft of drafts) {
        if (value) draft.metadata[DEAD_KEY] = true;
        else delete draft.metadata[DEAD_KEY];
      }
    });

  await write(dead);
  try {
    await syncMarkers(ids);
  } catch (error) {
    await write(!dead); // não deixa o estado pela metade
    throw error;
  }
}
