/** Two initials for players with no photo on file. Lives apart from the
 *  component files so fast refresh keeps working. */
export function initials(name: string) {
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase()
}
