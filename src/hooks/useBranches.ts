import { branchesQuery } from '../api/catalog'
import { useQuery } from './useQuery'

/** Branches are needed in the header, banner and footer; the shared cache makes that a single request. */
export const useBranches = () => useQuery(branchesQuery)

/** Digits-only WhatsApp number of the last active branch ('' until branches have loaded). */
export function useWhatsappNumber(): string {
  const { data } = useBranches()
  return data?.[data.length - 1]?.whatsapp_number?.replace(/\D/g, '') ?? ''
}
