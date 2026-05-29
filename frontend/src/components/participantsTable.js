import {
  escapeHtml,
  formatDateTime,
  formatDistance,
  formatPercent,
  parseMetric
} from "../utils/formatters.js";

const getProgressRatio = (participante) => {
  const covered = parseMetric(participante.kmPercorrido);
  const target = parseMetric(participante.kmCadastrado);

  if (covered === null || target === null || target <= 0) {
    return null;
  }

  return covered / target;
};

export const createParticipantsTable = ({ participantes, loading, filter }) => {
  if (loading) {
    return `
      <div class="table-empty">
        <strong>Carregando participantes...</strong>
        <span>Assim que a API responder, a grade sera preenchida aqui.</span>
      </div>
    `;
  }

  if (participantes.length === 0) {
    const message = filter
      ? "Nenhum participante combina com a busca aplicada."
      : "Nenhum participante foi registrado ainda.";

    return `
      <div class="table-empty">
        <strong>Painel vazio</strong>
        <span>${message}</span>
      </div>
    `;
  }

  const rows = participantes
    .map((participante) => {
      const ratio = getProgressRatio(participante);
      const progressLabel = ratio === null ? "--" : formatPercent(ratio);
      const progressWidth =
        ratio === null ? 0 : Math.max(6, Math.min(ratio * 100, 100));
      const shortId = escapeHtml(String(participante._id ?? "").slice(-6).toUpperCase());
      const genero = escapeHtml(participante.genero || "Nao informado");

      return `
        <tr>
          <td>
            <div class="participant-cell">
              <strong>${escapeHtml(participante.nome || "Sem nome")}</strong>
              <span>Ref ${shortId || "------"}</span>
            </div>
          </td>
          <td>${genero}</td>
          <td>${escapeHtml(participante.peso || "--")}</td>
          <td>${escapeHtml(participante.altura || "--")}</td>
          <td>${formatDistance(participante.kmPercorrido)}</td>
          <td>${formatDistance(participante.kmCadastrado)}</td>
          <td>
            <div class="table-progress">
              <div class="table-progress-track">
                <span style="width: ${progressWidth}%"></span>
              </div>
              <small>${progressLabel}</small>
            </div>
          </td>
          <td>${formatDateTime(participante.criadoEm)}</td>
        </tr>
      `;
    })
    .join("");

  return `
    <div class="table-wrap">
      <table class="roster-table">
        <thead>
          <tr>
            <th>Participante</th>
            <th>Genero</th>
            <th>Peso</th>
            <th>Altura</th>
            <th>Km percorrido</th>
            <th>Km cadastrado</th>
            <th>Progresso</th>
            <th>Registro</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;
};
