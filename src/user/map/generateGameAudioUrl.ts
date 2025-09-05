import { appendToEnumIndex, UrlEntry } from "@ap/user/map/enumIndexUtils";

export type AudioEntry = {
  name: string; // original file name (with extension)
  value: string; // url
};

export async function updateGameAudioUrlIndex(newItems: AudioEntry[]) {
  const items: UrlEntry[] = newItems.map((i) => ({ name: i.name, value: i.value }));
  await appendToEnumIndex("GameAudioUrl.ts", "GameAudioUrl", items);
}
