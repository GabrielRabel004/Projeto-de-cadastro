import { createStatCards } from "../components/statCards.js";
import { createParticipantsTable } from "../components/participantsTable.js";
import {
  escapeHtml,
  formatDateTime,
  formatDistance,
  formatPercent,
  getInitials
} from "../utils/formatters.js";

const getStatusMeta = (connection) => {
  if (connection === "online") {
    return {
      label: "API conectada",
      className: "status-online"
    };
  }

  if (connection === "offline") {
    return {
      label: "API indisponivel",
      className: "status-offline"
    };
  }

  return {
    label: "Lendo dados",
    className: "status-checking"
  };
};

export const createDashboardPage = ({ state, metrics, filteredParticipants }) => {
  const status = getStatusMeta(state.connection);
  const lastUpdated = state.lastUpdatedAt
    ? formatDateTime(state.lastUpdatedAt)
    : "Ainda sem leitura";

  const noticeMarkup = state.notice
    ? `
        <div class="notice notice-${state.notice.type}">
          <strong>${state.notice.type === "error" ? "Falha" : "Atualizacao"}</strong>
          <span>${escapeHtml(state.notice.text)}</span>
        </div>
      `
    : "";

  const distributionMarkup =
    metrics.genderBreakdown.length > 0
      ? metrics.genderBreakdown
          .map(
            (item) => `
              <div class="distribution-row">
                <span>${escapeHtml(item.label)}</span>
                <strong>${item.count}</strong>
              </div>
            `
          )
          .join("")
      : `
          <div class="distribution-row">
            <span>Sem dados</span>
            <strong>0</strong>
          </div>
        `;

  const highlightName = metrics.topParticipant?.nome || "Aguardando destaque";
  const highlightDistance = metrics.topParticipant
    ? formatDistance(metrics.topParticipant.kmPercorrido)
    : "--";

  return `
    <header class="topbar panel-surface">
      <div class="brand-block">
        <span class="brand-chip">SISTEMA 00</span>
        <div class="brand-copy">
          <p>Rota da Competicao</p>
          <h1>Painel visual para inscricao e monitoramento.</h1>
        </div>
      </div>

      <div class="topbar-side">
        <span class="status-pill ${status.className}">${status.label}</span>
        <small>Ultima leitura: ${lastUpdated}</small>
      </div>
    </header>

    <section class="hero-grid">
      <article class="hero-copy panel-surface">
        <p class="eyebrow">Camada visual completa</p>
        <h2>
          Um frontend pronto para captar inscritos, acompanhar metas e exportar a operacao sem sair da tela.
        </h2>
        <p class="lead">
          A interface combina formulario de inscricao, painel de pulso e grade administrativa para o seu backend
          atual de participantes.
        </p>

        <div class="hero-actions">
          <button class="button button-primary" type="button" data-action="jump-form">
            Nova inscricao
          </button>
          <button class="button button-secondary" type="button" data-action="jump-roster">
            Ver grade
          </button>
        </div>

        ${noticeMarkup}
      </article>

      <aside class="hero-pulse panel-surface">
        <div class="hero-pulse-head">
          <div>
            <p class="eyebrow">Pulso do sistema</p>
            <h3>Centro de comando</h3>
          </div>
          <div class="pulse-orb">
            <span>${metrics.total}</span>
            <small>inscritos</small>
          </div>
        </div>

        <div class="endpoint-box">
          <label for="apiBase">Base da API</label>
          <div class="endpoint-row">
            <input
              id="apiBase"
              name="apiBase"
              type="text"
              value="${escapeHtml(state.apiBase)}"
              placeholder="http://localhost:3000"
              autocomplete="off"
            />
            <button class="button button-secondary" type="button" data-action="save-api">
              Atualizar
            </button>
          </div>
        </div>

        <div class="pulse-grid">
          <div class="pulse-card">
            <span>Media percorrida</span>
            <strong>${formatDistance(metrics.averageDistance)}</strong>
          </div>
          <div class="pulse-card">
            <span>Meta batida</span>
            <strong>${formatPercent(metrics.goalRate)}</strong>
          </div>
          <div class="pulse-card">
            <span>Melhor marca</span>
            <strong>${highlightDistance}</strong>
          </div>
          <div class="pulse-card">
            <span>Destaque</span>
            <strong>${escapeHtml(highlightName)}</strong>
          </div>
        </div>
      </aside>
    </section>

    <section class="workspace-grid">
      <article class="panel-surface form-panel" id="inscricao">
        <div class="section-head">
          <div>
            <p class="eyebrow">Inscricao</p>
            <h3>Novo participante</h3>
          </div>
          <span class="section-kicker">Fluxo direto para a API</span>
        </div>

        <form class="participant-form" data-form="participant">
          <label>
            <span>Nome</span>
            <input
              type="text"
              name="nome"
              placeholder="Nome completo"
              value="${escapeHtml(state.form.nome)}"
              required
            />
          </label>

          <div class="field-pair">
            <label>
              <span>Peso</span>
              <input
                type="text"
                name="peso"
                placeholder="Ex: 72"
                value="${escapeHtml(state.form.peso)}"
              />
            </label>

            <label>
              <span>Altura</span>
              <input
                type="text"
                name="altura"
                placeholder="Ex: 1.74"
                value="${escapeHtml(state.form.altura)}"
              />
            </label>
          </div>

          <label>
            <span>Genero</span>
            <select name="genero">
              <option value="">Selecione</option>
              <option value="Feminino" ${state.form.genero === "Feminino" ? "selected" : ""}>Feminino</option>
              <option value="Masculino" ${state.form.genero === "Masculino" ? "selected" : ""}>Masculino</option>
              <option value="Outro" ${state.form.genero === "Outro" ? "selected" : ""}>Outro</option>
              <option value="Nao informar" ${state.form.genero === "Nao informar" ? "selected" : ""}>Nao informar</option>
            </select>
          </label>

          <div class="field-pair">
            <label>
              <span>Km percorrido</span>
              <input
                type="number"
                name="kmPercorrido"
                placeholder="0"
                min="0"
                step="0.1"
                value="${escapeHtml(state.form.kmPercorrido)}"
              />
            </label>

            <label>
              <span>Km cadastrado</span>
              <input
                type="number"
                name="kmCadastrado"
                placeholder="0"
                min="0"
                step="0.1"
                value="${escapeHtml(state.form.kmCadastrado)}"
              />
            </label>
          </div>

          <button class="button button-primary button-submit" type="submit" ${state.submitting ? "disabled" : ""}>
            ${state.submitting ? "Salvando..." : "Salvar participante"}
          </button>
        </form>
      </article>

      <aside class="panel-surface preview-panel">
        <div class="section-head">
          <div>
            <p class="eyebrow">Leitura ao vivo</p>
            <h3>Cartao do atleta</h3>
          </div>
          <span class="section-kicker">Preview instantaneo</span>
        </div>

        <div class="preview-identity">
          <div class="preview-avatar" data-preview="avatar">${getInitials(state.form.nome)}</div>
          <div>
            <strong data-preview="name">${escapeHtml(state.form.nome || "Aguardando nome")}</strong>
            <span data-preview="profile">${escapeHtml(state.form.genero || "Defina o perfil para visualizar o resumo")}</span>
          </div>
        </div>

        <div class="preview-stats">
          <div>
            <span>Peso</span>
            <strong data-preview="peso">${escapeHtml(state.form.peso || "--")}</strong>
          </div>
          <div>
            <span>Altura</span>
            <strong data-preview="altura">${escapeHtml(state.form.altura || "--")}</strong>
          </div>
          <div>
            <span>Km percorrido</span>
            <strong data-preview="kmPercorrido">${escapeHtml(state.form.kmPercorrido || "--")}</strong>
          </div>
          <div>
            <span>Km cadastrado</span>
            <strong data-preview="kmCadastrado">${escapeHtml(state.form.kmCadastrado || "--")}</strong>
          </div>
        </div>

        <div class="preview-progress">
          <div class="preview-progress-head">
            <span>Ritmo estimado</span>
            <strong data-preview="progressLabel">--</strong>
          </div>
          <div class="preview-progress-track">
            <span data-preview="progressBar"></span>
          </div>
        </div>

        <div class="preview-callout">
          <p>Ultimo destaque</p>
          <strong>${escapeHtml(highlightName)}</strong>
          <span>Maior distancia atual: ${highlightDistance}</span>
        </div>
      </aside>
    </section>

    <section class="insights-grid">
      <article class="panel-surface metrics-panel">
        <div class="section-head">
          <div>
            <p class="eyebrow">Metricas</p>
            <h3>Leitura administrativa</h3>
          </div>
        </div>

        <div class="metrics-grid">
          ${createStatCards(metrics)}
        </div>
      </article>

      <aside class="panel-surface intelligence-panel">
        <div class="section-head">
          <div>
            <p class="eyebrow">Inteligencia rapida</p>
            <h3>Recortes da base</h3>
          </div>
        </div>

        <div class="intelligence-card">
          <span>Participante com maior distancia</span>
          <strong>${escapeHtml(highlightName)}</strong>
          <small>${highlightDistance}</small>
        </div>

        <div class="intelligence-card">
          <span>Avanco medio sobre a meta</span>
          <strong>${formatPercent(metrics.averageProgress)}</strong>
          <small>Comparativo entre km percorrido e km cadastrado</small>
        </div>

        <div class="distribution-panel">
          <p>Distribuicao por genero</p>
          ${distributionMarkup}
        </div>
      </aside>
    </section>

    <section class="panel-surface roster-panel" id="roster">
      <div class="section-head roster-head">
        <div>
          <p class="eyebrow">Grade operacional</p>
          <h3>Participantes cadastrados</h3>
        </div>

        <div class="roster-tools">
          <input
            type="search"
            name="filter"
            value="${escapeHtml(state.filter)}"
            placeholder="Buscar por nome, genero ou referencia"
            data-input="filter"
            autocomplete="off"
          />
          <button class="button button-secondary" type="button" data-action="refresh">
            Atualizar
          </button>
          <button class="button button-primary" type="button" data-action="export">
            Exportar Excel
          </button>
        </div>
      </div>

      <div class="roster-meta">
        <span>${filteredParticipants.length} exibido(s)</span>
        <span>${metrics.total} total no banco</span>
      </div>

      ${createParticipantsTable({
        participantes: filteredParticipants,
        loading: state.loading,
        filter: state.filter
      })}
    </section>
  `;
};
