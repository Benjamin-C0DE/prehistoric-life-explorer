const files = import.meta.glob<string>("../../assets/species/*.jpg", { eager: true, import: "default" });
export function speciesImage(key: string): string | undefined {
  return files[`../../assets/species/${key}.jpg`];
}
