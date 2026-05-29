const numberFormatter = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 1
});

const percentFormatter = new Intl.NumberFormat("pt-BR", {
  style: "percent",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0
});

export const escapeHtml = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

export const parseMetric = (value) => {
  const normalized = String(value ?? "").trim().replace(",", ".");
  const parsed = Number.parseFloat(normalized);

  return Number.isFinite(parsed) ? parsed : null;
};

export const formatNumber = (value) => {
  const parsed = parseMetric(value);
  return parsed === null ? "--" : numberFormatter.format(parsed);
};

export const formatPercent = (value) => {
  if (!Number.isFinite(value)) {
    return "--";
  }

  return percentFormatter.format(value);
};

export const formatDateTime = (value) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "--";
  }

  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short"
  }).format(date);
};

export const formatDistance = (value) => {
  const parsed = parseMetric(value);
  return parsed === null ? "--" : `${numberFormatter.format(parsed)} km`;
};

export const getInitials = (name) => {
  const tokens = String(name ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (tokens.length === 0) {
    return "RC";
  }

  return tokens
    .slice(0, 2)
    .map((token) => token[0].toUpperCase())
    .join("");
};

export const normalizeText = (value) =>
  String(value ?? "")
    .normalize("NFD")
    .replaceAll(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
