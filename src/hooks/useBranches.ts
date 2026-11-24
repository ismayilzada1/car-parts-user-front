import { branchesQuery, getCachedGuestWhatsapp } from '../api/catalog'
import { useQuery } from './useQuery'

/** Branches are needed in the header, banner and footer; the shared cache makes that a single request. */
export const useBranches = () => useQuery(branchesQuery)

/** Digits-only admin default WhatsApp number (GUEST_WHATSAPP_NUMBER), falling back to a branch number until loaded. */
export function useWhatsappNumber(): string {
  const { data } = useBranches()
  const adminWa = getCachedGuestWhatsapp()
  if (adminWa) return adminWa
  return data?.[data.length - 1]?.whatsapp_number?.replace(/\D/g, '') ?? ''
}
