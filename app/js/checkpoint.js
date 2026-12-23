// "Save status": a restore point of which tasks were done, kept in the account (the last 10).

import { S, save, CHECKPOINT_MAX } from "./store.js";
import * as M from "./model.js";

export function addCheckpoint() {
  const tasks = S.plan.tasks;
  const cp = {
    at: new Date().toISOString(), week: M.currentWeek(),
    done: tasks.filter(t => t.done).map(t => `${t.id}|${t.doneAt || ""}`),
    dropped: tasks.filter(t => t.dropped).map(t => t.id),
    counts: { tasks: tasks.length, done: tasks.filter(t => t.done).length, sessions: S.sessions.list.length, apps: S.apps.list.length, letters: (S.cover?.list || []).length }
  };
  S.checkpoints.list.unshift(cp);
  S.checkpoints.list = S.checkpoints.list.slice(0, CHECKPOINT_MAX);
  save("checkpoints");
  return cp;
}

// Tasks done at the checkpoint that aren't done now (still in the plan), and the reverse.
export function compareCheckpoint(cp) {
  const then = new Map(cp.done.map(x => { const i = x.lastIndexOf("|"); return [x.slice(0, i), x.slice(i + 1)]; }));
  const lost = [], gained = [];
  for (const t of S.plan.tasks) {
    if (then.has(t.id) && !t.done) lost.push({ t, doneAt: then.get(t.id) });
    else if (!then.has(t.id) && t.done) gained.push(t);
  }
  return { lost, gained };
}

export function restoreDone(items) {
  for (const { t, doneAt } of items) {
    t.done = true; t.doneAt = doneAt || t.doneAt || "";
    if (t.carryPending) { t.week = t.carriedFrom || t.week; t.carryPending = false; }
  }
  save("plan");
}
