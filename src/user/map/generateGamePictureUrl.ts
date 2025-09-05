import { appendToEnumIndex, UrlEntry } from "@ap/user/map/enumIndexUtils";

export type PictureEntry = {
  name: string; // original file name (with extension)
  value: string; // url or hash
};

export async function updateGamePictureUrlIndex(newItems: PictureEntry[]) {
  const items: UrlEntry[] = newItems.map((i) => ({ name: i.name, value: i.value }));
  await appendToEnumIndex("GamePictureUrl.ts", "GamePictureUrl", items);
}
