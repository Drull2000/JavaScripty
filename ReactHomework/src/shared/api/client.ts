export async function fetchJson(
  path: string,
  options?: RequestInit,
): Promise<{ response: Response; data: unknown }> {
  const response = await fetch(path, options)
  const data: unknown = await response.json()

  return { response, data }
}
