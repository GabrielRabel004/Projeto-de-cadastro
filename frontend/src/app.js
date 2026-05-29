import { createDashboardPage } from "./pages/dashboardPage.js";
import { createParticipanteService } from "./services/participanteService.js";
import {
  formatPercent,
  getInitials,
  normalizeText,
  parseMetric
} from "./utils/formatters.js";

const root = document.querySelector("#app");
const apiStorageKey = "sistema-competicao-api-base";

const emptyForm = {
  nome: "",
  peso: "",
  altura: "",
  genero: "",
  kmPercorrido: "",
  kmCadastrado: ""
};

const state = {
  apiBase: localStorage.getItem(apiStorageKey) || "http://localhost:3000",
  participantes: [],
  loading: true,
  submitting: false,
  connection: "checking",
  lastUpdatedAt: "",
  filter: "",
  notice: null,
  form: { ...emptyForm }
};

const service = createParticipanteService(() => state.apiBase);

const normalizeApiBase = (value) => {
  const trimmed = String(value ?? "").trim();

  if (!trimmed) {
    return "";
  }

  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`;
  return withProtocol.replace(/\/+$/, "");
};

const sum = (values) => values.reduce((accumulator, value) => accumulator + value, 0);

const getMetrics = (participantes) => {
  const coveredDistances = participantes
    .map((participante) => parseMetric(participante.kmPercorrido))
    .filter((value) => value !== null);

  const targetDistances = participantes
    .map((participante) => parseMetric(participante.kmCadastrado))
    .filter((value) => value !== null);

  const progressRatios = participantes
    .map((participante) => {
      const covered = parseMetric(participante.kmPercorrido);
      const target = parseMetric(participante.kmCadastrado);

      if (covered === null || target === null || target <= 0) {
        return null;
      }

      return covered / target;
    })
    .filter((value) => value !== null);

  const goalHits = participantes.filter((participante) => {
    const covered = parseMetric(participante.kmPercorrido);
    const target = parseMetric(participante.kmCadastrado);

    return covered !== null && target !== null && target > 0 && covered >= target;
  }).length;

  const sortedByDistance = [...participantes].sort((left, right) => {
    const leftDistance = parseMetric(left.kmPercorrido) ?? -1;
    const rightDistance = parseMetric(right.kmPercorrido) ?? -1;
    return rightDistance - leftDistance;
  });

  const genderCounter = new Map();

  participantes.forEach((participante) => {
    const label = participante.genero?.trim() || "Nao informado";
    genderCounter.set(label, (genderCounter.get(label) || 0) + 1);
  });

  return {
    total: participantes.length,
    averageDistance:
      coveredDistances.length > 0 ? sum(coveredDistances) / coveredDistances.length : null,
    averageTarget:
      targetDistances.length > 0 ? sum(targetDistances) / targetDistances.length : null,
    goalHits,
    goalRate: participantes.length > 0 ? goalHits / participantes.length : 0,
    averageProgress:
      progressRatios.length > 0 ? sum(progressRatios) / progressRatios.length : 0,
    topParticipant: sortedByDistance[0] || null,
    genderBreakdown: [...genderCounter.entries()]
      .map(([label, count]) => ({ label, count }))
      .sort((left, right) => right.count - left.count)
  };
};

const sortParticipantes = (participantes) =>
  [...participantes].sort((left, right) => {
    const leftDate = new Date(left.criadoEm).getTime();
    const rightDate = new Date(right.criadoEm).getTime();
    return rightDate - leftDate;
  });

const filterParticipantes = (participantes, filter) => {
  const normalizedFilter = normalizeText(filter);

  if (!normalizedFilter) {
    return participantes;
  }

  return participantes.filter((participante) => {
    const reference = String(participante._id ?? "").slice(-6);
    const searchable = [participante.nome, participante.genero, reference]
      .map((value) => normalizeText(value))
      .join(" ");

    return searchable.includes(normalizedFilter);
  });
};

const captureFocusSnapshot = () => {
  const activeElement = document.activeElement;

  if (!activeElement || !root.contains(activeElement)) {
    return null;
  }

  const tagName = activeElement.tagName;

  if (!["INPUT", "SELECT", "TEXTAREA"].includes(tagName)) {
    return null;
  }

  return {
    id: activeElement.id || "",
    name: activeElement.getAttribute("name") || "",
    dataInput: activeElement.getAttribute("data-input") || "",
    selectionStart:
      typeof activeElement.selectionStart === "number"
        ? activeElement.selectionStart
        : null,
    selectionEnd:
      typeof activeElement.selectionEnd === "number" ? activeElement.selectionEnd : null
  };
};

const restoreFocusSnapshot = (snapshot) => {
  if (!snapshot) {
    return;
  }

  const selector =
    (snapshot.id && `#${snapshot.id}`) ||
    (snapshot.dataInput && `[data-input="${snapshot.dataInput}"]`) ||
    (snapshot.name && `[name="${snapshot.name}"]`);

  if (!selector) {
    return;
  }

  const nextElement = root.querySelector(selector);

  if (!nextElement) {
    return;
  }

  nextElement.focus();

  if (
    typeof nextElement.setSelectionRange === "function" &&
    snapshot.selectionStart !== null &&
    snapshot.selectionEnd !== null
  ) {
    nextElement.setSelectionRange(snapshot.selectionStart, snapshot.selectionEnd);
  }
};

const render = () => {
  const focusSnapshot = captureFocusSnapshot();
  const metrics = getMetrics(state.participantes);
  const filteredParticipants = filterParticipantes(state.participantes, state.filter);

  root.innerHTML = createDashboardPage({
    state,
    metrics,
    filteredParticipants
  });

  bindEvents();
  paintPreview();
  restoreFocusSnapshot(focusSnapshot);
};

const setNotice = (type, text) => {
  state.notice = { type, text };
};

const paintPreview = () => {
  const previewMap = {
    avatar: getInitials(state.form.nome),
    name: state.form.nome || "Aguardando nome",
    profile: state.form.genero || "Defina o perfil para visualizar o resumo",
    peso: state.form.peso || "--",
    altura: state.form.altura || "--",
    kmPercorrido: state.form.kmPercorrido || "--",
    kmCadastrado: state.form.kmCadastrado || "--"
  };

  Object.entries(previewMap).forEach(([key, value]) => {
    const node = root.querySelector(`[data-preview="${key}"]`);

    if (!node) {
      return;
    }

    node.textContent = value;
  });

  const covered = parseMetric(state.form.kmPercorrido);
  const target = parseMetric(state.form.kmCadastrado);
  const ratio =
    covered !== null && target !== null && target > 0 ? Math.min(covered / target, 1) : null;

  const progressLabel = root.querySelector('[data-preview="progressLabel"]');
  const progressBar = root.querySelector('[data-preview="progressBar"]');

  if (progressLabel) {
    progressLabel.textContent = ratio === null ? "--" : formatPercent(ratio);
  }

  if (progressBar) {
    progressBar.style.width = `${ratio === null ? 8 : Math.max(ratio * 100, 8)}%`;
  }
};

const jumpTo = (sectionId) => {
  document.getElementById(sectionId)?.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
};

const syncFormState = (event) => {
  const { name, value } = event.target;

  if (!name || !(name in state.form)) {
    return;
  }

  state.form[name] = value;
  paintPreview();
};

const loadParticipantes = async () => {
  state.loading = true;
  state.connection = "checking";
  render();

  try {
    const participantes = await service.listarParticipantes();
    state.participantes = sortParticipantes(participantes);
    state.loading = false;
    state.connection = "online";
    state.lastUpdatedAt = new Date().toISOString();
  } catch (error) {
    state.loading = false;
    state.connection = "offline";
    setNotice("error", error.message);
  }

  render();
};

const handleSubmit = async (event) => {
  event.preventDefault();

  state.submitting = true;
  state.notice = null;
  render();

  try {
    await service.criarParticipante({
      nome: state.form.nome.trim(),
      peso: state.form.peso.trim(),
      altura: state.form.altura.trim(),
      genero: state.form.genero,
      kmPercorrido: state.form.kmPercorrido,
      kmCadastrado: state.form.kmCadastrado
    });

    state.form = { ...emptyForm };
    state.submitting = false;
    setNotice("success", "Participante salvo com sucesso.");
    await loadParticipantes();
    jumpTo("roster");
  } catch (error) {
    state.submitting = false;
    setNotice("error", error.message);
    render();
  }
};

const handleRefresh = async () => {
  state.notice = null;
  await loadParticipantes();
};

const handleExport = () => {
  if (state.participantes.length === 0) {
    setNotice("error", "Nao ha participantes para exportar.");
    render();
    return;
  }

  window.open(service.getExcelUrl(), "_blank", "noopener");
};

const handleSaveApi = async () => {
  const input = root.querySelector("#apiBase");
  const nextBase = normalizeApiBase(input?.value);

  if (!nextBase) {
    setNotice("error", "Informe um endereco valido para a API.");
    render();
    return;
  }

  state.apiBase = nextBase;
  localStorage.setItem(apiStorageKey, nextBase);
  setNotice("success", "Base da API atualizada. Recarregando painel.");
  await loadParticipantes();
};

const bindEvents = () => {
  root.querySelector('[data-action="jump-form"]')?.addEventListener("click", () => jumpTo("inscricao"));
  root.querySelector('[data-action="jump-roster"]')?.addEventListener("click", () => jumpTo("roster"));
  root.querySelector('[data-action="refresh"]')?.addEventListener("click", () => {
    void handleRefresh();
  });
  root.querySelector('[data-action="export"]')?.addEventListener("click", handleExport);
  root.querySelector('[data-action="save-api"]')?.addEventListener("click", () => {
    void handleSaveApi();
  });
  root.querySelector('[data-form="participant"]')?.addEventListener("submit", (event) => {
    void handleSubmit(event);
  });

  root.querySelectorAll('[data-form="participant"] input, [data-form="participant"] select').forEach((element) => {
    element.addEventListener("input", syncFormState);
    element.addEventListener("change", syncFormState);
  });

  root.querySelector('[data-input="filter"]')?.addEventListener("input", (event) => {
    state.filter = event.target.value;
    render();
  });
};

render();
void loadParticipantes();
