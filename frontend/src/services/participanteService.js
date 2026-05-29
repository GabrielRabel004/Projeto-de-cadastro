const jsonHeaders = {
  "Content-Type": "application/json"
};

const normalizeBaseUrl = (value) => String(value ?? "").trim().replace(/\/+$/, "");

const buildUrl = (baseUrl, path = "") => `${normalizeBaseUrl(baseUrl)}${path}`;

const ensureSuccess = async (response) => {
  if (response.ok) {
    return response;
  }

  let payload = null;

  try {
    payload = await response.json();
  } catch (error) {
    payload = null;
  }

  const message =
    payload?.erro ||
    payload?.message ||
    `Falha na requisicao (${response.status})`;

  throw new Error(message);
};

export const createParticipanteService = (getBaseUrl) => ({
  async listarParticipantes() {
    const response = await fetch(buildUrl(getBaseUrl(), "/participantes"));
    await ensureSuccess(response);
    return response.json();
  },

  async criarParticipante(payload) {
    const response = await fetch(buildUrl(getBaseUrl(), "/participantes"), {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify(payload)
    });

    await ensureSuccess(response);
    return response.json();
  },

  getExcelUrl() {
    return buildUrl(getBaseUrl(), "/participantes/excel");
  }
});
