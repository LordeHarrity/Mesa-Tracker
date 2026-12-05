/** Cálculo puro (sem SDK) da posição e do tamanho do marcador sobre um token. */

export interface Vec {
  x: number;
  y: number;
}

export interface TokenShape {
  position: Vec;
  rotation: number;
  scale: Vec;
  image: { width: number; height: number; url: string };
  grid: { dpi: number; offset: Vec };
}

export interface MarkerSource {
  width: number;
  height: number;
  url: string;
}

export function markerPlacement(
  token: TokenShape,
  marker: MarkerSource,
  sceneDpi: number,
  coverage: number,
) {
  const unit = sceneDpi / token.grid.dpi;

  // O "position" de uma imagem é o ponto grid.offset, que nem sempre é o centro.
  const localX = (token.image.width / 2 - token.grid.offset.x) * unit * token.scale.x;
  const localY = (token.image.height / 2 - token.grid.offset.y) * unit * token.scale.y;
  const radians = (token.rotation * Math.PI) / 180;
  const position = {
    x: token.position.x + localX * Math.cos(radians) - localY * Math.sin(radians),
    y: token.position.y + localX * Math.sin(radians) + localY * Math.cos(radians),
  };

  const scaleX = Math.abs(token.scale.x) || 1;
  const scaleY = Math.abs(token.scale.y) || 1;
  const smallestSide = Math.min(
    token.image.width * unit * scaleX,
    token.image.height * unit * scaleY,
  );
  // Escala igual nos dois eixos para o X nunca ficar distorcido.
  const scale = Math.min(scaleX, scaleY);
  const dpi =
    (Math.max(marker.width, marker.height) * sceneDpi * scale) /
    (smallestSide * coverage);

  return {
    position,
    rotation: token.rotation,
    scale: { x: scale, y: scale },
    grid: { dpi, offset: { x: marker.width / 2, y: marker.height / 2 } },
  };
}

/**
 * Resume tudo que NÃO é acompanhado automaticamente pelo anexo do Owlbear
 * (troca de imagem, realinhamento, distorção, espelhamento). Se mudar,
 * o marcador precisa ser recriado.
 */
export function markerSignature(
  token: TokenShape,
  marker: MarkerSource,
  coverage: number,
): string {
  const ratio = Math.abs(token.scale.x / (token.scale.y || 1));
  return JSON.stringify([
    token.image.url,
    token.image.width,
    token.image.height,
    token.grid.dpi,
    token.grid.offset.x,
    token.grid.offset.y,
    ratio.toFixed(3),
    Math.sign(token.scale.x),
    Math.sign(token.scale.y),
    marker.url,
    marker.width,
    marker.height,
    coverage,
  ]);
}
