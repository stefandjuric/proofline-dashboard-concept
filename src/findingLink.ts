export function findingHref(id: string, params: URLSearchParams): string {
  const next = new URLSearchParams(params);
  next.set("open", id);
  const search = next.toString();
  return `${window.location.pathname}?${search}#${id}`;
}

export function absoluteFindingHref(id: string, params: URLSearchParams): string {
  return new URL(findingHref(id, params), window.location.origin).toString();
}
