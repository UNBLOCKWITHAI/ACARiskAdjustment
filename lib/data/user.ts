import { demo } from "./fixtures";
import type { Person } from "./types";

const key = "file-history-user";

export function getUsers() {
  return demo.users;
}

export function readUser(): Person {
  try {
    const saved = localStorage.getItem(key);
    return getUsers().find(user => user.name === saved)?.name ?? demo.currentUser;
  } catch {
    return demo.currentUser;
  }
}

export function saveUser(name: Person) {
  try {
    localStorage.setItem(key, name);
  } catch { /* The menu keeps the selection in memory. */ }
}

export function resetDemo() {
  try {
    for (const name of Object.keys(localStorage)) {
      if (name.startsWith("file-history-")) localStorage.removeItem(name);
    }
  } catch { /* Reload even when storage is unavailable. */ }
}
