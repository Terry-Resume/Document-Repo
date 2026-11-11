// Pure helpers for the Document Hub: file naming, colours, relative time, owners and seed data.
// Kept out of App.jsx so they can be tested without a browser.
import { TEAM, toolUrl } from "@kato8/core";

const DAY = 864e5;

export function codeFor(tax, kind, value) {
  return tax[kind]?.find((entry) => entry.name === value)?.code || "XX";
}

export function colorFor(tax, kind, value) {
  const entry = tax[kind]?.find((item) => item.name === value);
  return `var(--c${entry ? entry.c % 8 : 7})`;
}

export function slug(value) {
  return (
    String(value || "")
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/&/g, " and ")
      .replace(/[^A-Za-z0-9\s-]/g, " ")
      .split(/[\s-]+/)
      .filter(Boolean)
      .map((word) => word[0].toUpperCase() + word.slice(1))
      .join("-")
      .slice(0, 48)
      .replace(/-+$/, "") || "Untitled"
  );
}

export function fileName(doc, tax) {
  const version = String(Math.max(1, Number.parseInt(doc.version, 10) || 1)).padStart(2, "0");
  return [
    codeFor(tax, "games", doc.game),
    codeFor(tax, "departments", doc.department),
    codeFor(tax, "categories", doc.category),
    slug(doc.shortName || doc.title),
    `v${version}`,
  ].join("_");
}

export function timeAgo(timestamp) {
  if (!timestamp) return "—";
  const seconds = (Date.now() - timestamp) / 1000;
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: seconds / 86400 > 300 ? "numeric" : undefined,
  });
}

/** Only http(s) links are rendered as hrefs. Stored data is untrusted: a tampered record must not become a javascript: link. */
export function safeHref(value) {
  const link = String(value ?? "").trim();
  return /^https?:\/\//i.test(link) ? link : undefined;
}

// Owners are suite roster ids (the same ids HR and the hub use). An id that is not on the roster is shown as typed.
const roster = new Map(TEAM.map((member) => [member.id, member]));
export const ownerName = (id) => (id ? roster.get(id)?.name ?? String(id) : "");
export const ownerOptions = () => TEAM.map(({ id, name, role }) => ({ id, name, role }));

/** Where the "Central Command" link points. Override with VITE_KATO8_URL_HUB. */
export const hubUrl = () => toolUrl("hub", (name) => import.meta.env?.[name]);

/** Seed documents store ages in days so the library always looks current. */
export function seedDocs(docs, now = Date.now()) {
  return docs.map(({ createdDaysAgo = 30, updatedDaysAgo = 7, ...doc }) => ({
    ...doc,
    _id: doc.id,
    createdAt: now - createdDaysAgo * DAY,
    updatedAt: now - updatedDaysAgo * DAY,
  }));
}
