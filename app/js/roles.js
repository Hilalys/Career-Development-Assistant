// The person's target role, career stage and aim, read from Settings → About you.

import { S } from "./store.js";
import { ROLES, STAGES, AIMS, roleById } from "./roles-data.js";

export { ROLES, STAGES, AIMS, roleById };
export const currentRole = () => roleById(S.settings?.me?.role);
export const roleTitle = () => currentRole().label;
export const roleSearch = () => currentRole().search;
export const roleTitles = () => currentRole().titles;
export const isVisualRole = (r = currentRole()) => r.group === "Visual design";
// "a product designer", "a graphic designer", "a UX researcher"
export function roleLine() {
  const t = currentRole().label.split(" / ")[0].toLowerCase().replace(/^ux /, "UX ").replace(/^ui /, "UI ");
  return `${/^[aeiou]/i.test(t) && !/^u[xi]\b/i.test(t) ? "an" : "a"} ${t}`;
}
const label = (list, v) => (list.find(([k]) => k === v) || [])[1] || "";
export const stageText = () => label(STAGES, S.settings?.me?.stage);
export const aimText = () => label(AIMS, S.settings?.me?.aim);
