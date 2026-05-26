let index = 1;

export function getUniqueId(type: string = "unknown"): string {
  index++;
  return type.concat(Date.now().toString()).concat(index.toString());
}
