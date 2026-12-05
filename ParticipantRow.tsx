import { useEffect, useRef, useState } from "react";
import { parseInitiative } from "../initiative/combat";
import type { Participant } from "../initiative/store";

interface Props {
  participant: Participant;
  active: boolean;
  editable: boolean;
  onValue: (value: number) => void;
  onRemove: () => void;
}

export function ParticipantRow({ participant, active, editable, onValue, onRemove }: Props) {
  const [draft, setDraft] = useState(String(participant.value));
  const cancelled = useRef(false);
  const row = useRef<HTMLLIElement>(null);

  useEffect(() => setDraft(String(participant.value)), [participant.value]);
  useEffect(() => {
    if (active) row.current?.scrollIntoView({ block: "nearest" });
  }, [active]);

  function commit() {
    const value = cancelled.current ? null : parseInitiative(draft);
    cancelled.current = false;
    if (value === null || value === participant.value) setDraft(String(participant.value));
    else onValue(value);
  }

  const classes = ["row", active && "active", !participant.visible && "hidden"]
    .filter(Boolean)
    .join(" ");

  return (
    <li ref={row} className={classes} aria-current={active ? "step" : undefined}>
      <span className="marker" aria-hidden="true">{active ? "▶" : ""}</span>
      <span className="portrait">
        <img src={participant.imageUrl} alt="" />
        {participant.dead && <img className="portrait-dead" src="/death-marker.png" alt="Morto" />}
      </span>
      <span className="name" title={participant.name}>
        {participant.name}
        {!participant.visible && <small>oculto</small>}
      </span>
      {editable ? (
        <>
          <input
            className="value"
            inputMode="text"
            aria-label={`Iniciativa de ${participant.name}`}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onFocus={(event) => event.target.select()}
            onBlur={commit}
            onKeyDown={(event) => {
              if (event.key === "Escape") cancelled.current = true;
              if (event.key === "Enter" || event.key === "Escape") event.currentTarget.blur();
            }}
          />
          <button
            className="icon"
            onClick={onRemove}
            aria-label={`Remover ${participant.name} da iniciativa`}
            title="Remover da iniciativa"
          >
            ×
          </button>
        </>
      ) : (
        <span className="value readonly">{participant.value}</span>
      )}
    </li>
  );
}
