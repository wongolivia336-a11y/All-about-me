import type { ArchiveEntry } from "../data/library";

// The CRT is mounted in a separate Drei HTML root. Open large files in the
// room's DOM root so they are readable at viewport scale and share its locale.
type OpenFile = (entry: ArchiveEntry) => void;
const listeners = new Set<OpenFile>();

export function onMacFileOpen(listener: OpenFile) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function openMacFile(entry: ArchiveEntry) {
  listeners.forEach((listener) => listener(entry));
}
