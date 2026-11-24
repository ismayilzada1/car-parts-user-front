export type Lang = 'az'
export type L = Record<Lang, string>
export interface StockedBranch {
  id: string
  name: string
  city: string | null
  address_line: string | null
}
export interface Product {
  id: string; slug: string; code: string
  brand: string; brandName: string; model: string        // car brand (slug / display name) and car model
  category: string; categoryName: string; partBrand?: string; condition?: string
  name: L; price: number; oldPrice?: number; description: L; compat: string[];oemNumber?: string;
  in_stock: boolean; stockedBranches: StockedBranch[]; image: string | null
}
// export interface BlogPost { slug: string; tag: L; title: L; excerpt: L; body: L[]; date: string }
export interface Faq { q: L; a: L }
export interface Review { name: string; text: L }
export interface Branch { name: L; address: string; phone: string; map: string }
