/** Decide, sem chamar o SDK, o que precisa ser criado ou apagado. */

export interface DeadToken {
  id: string;
  signature: string;
}

export interface ExistingMarker {
  id: string;
  parentId: string | undefined;
  signature: string;
}

export function planMarkers(tokens: DeadToken[], markers: ExistingMarker[]) {
  const wanted = new Map(tokens.map((token) => [token.id, token.signature]));
  const covered = new Set<string>();
  const remove: string[] = [];

  for (const marker of markers) {
    const parent = marker.parentId;
    if (parent && wanted.get(parent) === marker.signature && !covered.has(parent)) {
      covered.add(parent);
    } else {
      remove.push(marker.id); // órfão, desatualizado ou duplicado
    }
  }

  return {
    remove,
    create: tokens.filter((token) => !covered.has(token.id)).map((token) => token.id),
  };
}
