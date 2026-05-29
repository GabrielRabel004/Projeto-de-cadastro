import { formatDistance, formatPercent } from "../utils/formatters.js";

export const createStatCards = (metrics) => {
  const cards = [
    {
      label: "Participantes ativos",
      value: String(metrics.total),
      note: metrics.total > 0 ? "Base pronta para leitura" : "Aguardando inscricoes",
      tone: "teal"
    },
    {
      label: "Media percorrida",
      value: formatDistance(metrics.averageDistance),
      note: "Volume medio registrado",
      tone: "coral"
    },
    {
      label: "Meta media",
      value: formatDistance(metrics.averageTarget),
      note: "Referencia declarada no cadastro",
      tone: "gold"
    },
    {
      label: "Objetivo batido",
      value: formatPercent(metrics.goalRate),
      note: `${metrics.goalHits} participante(s) atingiram a meta`,
      tone: "forest"
    }
  ];

  return cards
    .map(
      (card, index) => `
        <article class="metric-card metric-${card.tone}" style="animation-delay: ${index * 0.08}s">
          <p>${card.label}</p>
          <strong>${card.value}</strong>
          <span>${card.note}</span>
        </article>
      `
    )
    .join("");
};
