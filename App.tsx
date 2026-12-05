import { useState } from "react";
import { compareEntries, INITIAL_COMBAT, nextTurn, previousTurn } from "../initiative/combat";
import { removeFromInitiative, setInitiativeValue } from "../initiative/store";
import { ParticipantRow } from "./ParticipantRow";
import { useCombat, useReady, useRoom } from "./useOwlbear";

export function App() {
  const ready = useReady();
  const { role, sceneReady } = useRoom(ready);
  const { participants, combat, update } = useCombat(sceneReady);
  const [confirming, setConfirming] = useState(false);

  if (!ready) return <p className="empty">Abra esta extensão dentro do Owlbear Rodeo.</p>;
  if (!sceneReady) return <p className="empty">Abra uma cena para começar o combate.</p>;

  const isGM = role === "GM";
  const sorted = [...participants].sort(compareEntries);
  const shown = isGM ? sorted : sorted.filter((participant) => participant.visible);
  const active = sorted.find((participant) => participant.id === combat.activeId);
  const activeName = active
    ? isGM || active.visible ? active.name : "Alguém oculto"
    : combat.activeKey ? "Avance para o próximo" : "Combate não iniciado";

  function changeValue(id: string, value: number) {
    setInitiativeValue(id, value).catch((error) => console.error(error));
    if (id === combat.activeId) {
      update((current) =>
        current.activeKey ? { ...current, activeKey: { ...current.activeKey, value } } : current,
      );
    }
  }

  return (
    <main>
      <header>
        <div className="round">
          <span>Rodada</span>
          <strong>{combat.round}</strong>
        </div>
        <div className="turn" aria-live="polite">
          <span>Agindo agora</span>
          <strong title={activeName}>{activeName}</strong>
        </div>
        {isGM && (
          <button className="ghost" onClick={() => setConfirming(true)}>Reiniciar</button>
        )}
      </header>

      {confirming && (
        <div className="confirm" role="alertdialog" aria-label="Reiniciar combate">
          <p>Voltar à rodada 1 e limpar o turno atual?</p>
          <div>
            <button
              className="primary"
              onClick={() => {
                update(() => INITIAL_COMBAT);
                setConfirming(false);
              }}
            >
              Reiniciar
            </button>
            <button
              onClick={() => {
                update(() => INITIAL_COMBAT);
                removeFromInitiative(participants.map((participant) => participant.id));
                setConfirming(false);
              }}
            >
              Reiniciar e esvaziar lista
            </button>
            <button className="ghost" onClick={() => setConfirming(false)}>Cancelar</button>
          </div>
        </div>
      )}

      {shown.length === 0 ? (
        <p className="empty">
          {isGM
            ? "Clique com o botão direito em um token e escolha “Adicionar à iniciativa”."
            : "Aguardando o Mestre montar a iniciativa."}
        </p>
      ) : (
        <ol>
          {shown.map((participant) => (
            <ParticipantRow
              key={participant.id}
              participant={participant}
              active={participant.id === combat.activeId}
              editable={isGM}
              onValue={(value) => changeValue(participant.id, value)}
              onRemove={() => removeFromInitiative([participant.id])}
            />
          ))}
        </ol>
      )}

      {isGM && (
        <footer>
          <button
            onClick={() => update((current) => previousTurn(participants, current))}
            disabled={participants.length === 0 || !combat.activeKey}
          >
            Voltar
          </button>
          <button
            className="primary"
            onClick={() => update((current) => nextTurn(participants, current))}
            disabled={participants.length === 0}
          >
            {combat.activeKey ? "Próximo turno" : "Iniciar combate"}
          </button>
        </footer>
      )}
    </main>
  );
}
