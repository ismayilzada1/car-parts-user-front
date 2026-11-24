import type { Lang } from './types'
type Dict = Record<string, string>
const az: Dict = {
  'nav.parts': 'Ehtiyat hissələri', 'nav.oils': 'Yağlar', 'nav.about': 'Haqqımızda', 'nav.blog': 'Bloqlar', 'nav.faq': 'FAQ', 'nav.contact': 'Əlaqə', 'nav.menu': 'Menyu', 'nav.title': 'Naviqasiya',
  'call': 'Zəng et', 'chat': 'Çatda yaz', 'search.ph': 'Ad, marka, model və ya kateqoriya axtar…', 'search': 'Axtar',
  'hero.title': 'Avtomobil ehtiyat hissələri mağazası axtarırsan?', 'hero.cta': 'Elxan Avtodan soruş!',
  'garage.title': 'Avtomobilinizi seçin — uyğun hissələri dərhal tapın', 'garage.brand': 'Marka seçin', 'garage.model': 'Model seçin', 'garage.year': 'İl seçin', 'garage.find': 'Hissələri tap', 'garage.mycar': 'Avtomobilim', 'garage.select': 'Avtomobil seç', 'garage.fits': 'Sizin avtomobilinizə uyğundur', 'garage.apply': 'Avtomobilim üçün göstər',
  'brands.title': 'Markalar üzrə ehtiyat hissələri', 'brands.sub': 'Axtardığınız maşın ehtiyat hisselerini bir ünvandan alaraq vaxtınıza qənaət edin.',
  'brands.pick': 'Ehtiyat hissəsi üçün markanızı seçin', 'credit': 'Kreditlə', 'delivery': 'Çatdırılma', 'original': 'Orijinal', 'all.products': 'Bütün məhsullara bax',
  'why.title': 'Niyə biz?', 'why.text': 'Elxan Avto Ehtiyat Hissələri Mərkəzi avtomobil sahiblərinə orijinal və firma istehsalı ehtiyat hissələri təklif edir. Nissan, Infiniti, Toyota, Lexus, Mitsubishi, Hyundai, Kia, BMW, Mercedes, Opel, Chevrolet, Land Rover üçün nəğd və ya sərfəli kredit şərtləri ilə sifariş edin, ünvana çatdıraq.',
  'b1.t': 'Keyfiyyət', 'b1.d': 'Firma istehsalı avtomobil ehtiyat hissələri', 'b2.t': 'Kredit imkanı', 'b2.d': '18 ayadək faizsiz kredit', 'b3.t': 'Sürətli çatdırılma', 'b3.d': 'Ünvana çatdırılma', 'b4.t': '100% Zəmanət', 'b4.d': 'Bütün ehtiyat hissələrinə 100% zəmanət',
  'popular.title': 'Ən çox satılan ehtiyat hissələri', 'popular.sub': 'Ən çox satılan Nissan, Infiniti, Toyota, Lexus, Mitsubishi, Kia və Hyundai ehtiyat hissələrini indi araşdırın!',
  'ask.title': 'Sualın var? Cavablamağa hazırıq!', 'ask.text': 'Yaponiya, Koreya istehsalı, həmçinin BMW, Land Rover, Mercedes, Opel və Chevrolet markalarına aid orijinal ehtiyat hissələri ilə bağlı bütün suallarınızı Elxan Avto-dan soruşun!', 'ask.cta': 'Bizdən soruşun',
  'searched.title': 'Ən çox axtarılan ehtiyat hissələri', 'searched.sub': 'Ən çox axtarılan avtomobil ehtiyat hissələrini doğru ünvanda axtarın.', 'more': 'Daha çoxuna bax',
  'cats.title': 'Populyar axtarışlar', 'cats.sub': 'Müştərilərimizin ən çox axtardığı kateqoriyalara bir kliklə keçin.',
  'reviews.title': 'Müştəri rəyləri', 'blog.title': 'Bloqlar', 'faq.title': 'Ən çox verilən suallar', 'read': 'Daha çox oxu',
  'visit.title': 'Yolunuzu gözləyirik!', 'contact.us': 'Bizimlə əlaqə', 'branches': 'Filiallarımız', 'map': 'Xəritə', 'phones': 'Telefonlar', 'call.us': 'Zəng edin', 'online.chat': 'Onlayn çat',
  'hours': 'Bazar ertəsi – Cümə: 09:30 – 18:00 · Şənbə: 10:00 – 16:00', 'follow': 'Bizi izlə',
  'get': 'Əldə et', 'order.wa': 'WhatsApp ilə sifariş et', 'in.stock': 'Stokda var', 'out.stock': 'Stokda yoxdur',
  'branch.pick': 'Hansı filialdan soruşmaq istəyirsiniz?', 'branch.modal.sub': 'Bu məhsul bir neçə filialımızda stokdadır. Əlaqə saxlamaq istədiyiniz filialı seçin:', 'branch.any': 'Ümumi mərkəz',
  'catalog.title': 'Maşın ehtiyat hissələri mağazası', 'catalog.all': 'Bütün ehtiyat hissələri', 'filters': 'Filtrlər', 'clear': 'Təmizlə', 'category': 'Kateqoriya', 'category.search': 'Kateqoriya axtar…', 'brand': 'Marka', 'model': 'Model', 'year': 'İl', 'condition': 'Vəziyyəti', 'cond.NEW': 'Yeni', 'cond.OEM_GENUINE': 'Orijinal (OEM)', 'cond.AFTERMARKET': 'Firma (Aftermarket)', 'cond.USED': 'İşlənmiş', 'cond.REFURBISHED': 'Bərpa edilmiş', 'price': 'Qiymət (₼)', 'from': 'Min', 'to': 'Maks', 'sort': 'Sırala', 'sort.def': 'Defolt', 'sort.asc': 'Qiymət: aşağıdan yuxarı', 'sort.desc': 'Qiymət: yuxarıdan aşağı', 'sort.name': 'Ada görə (A–Z)',
  'shown': 'nəticə göstərildi', 'of': '/', 'none': 'Heç nə tapılmadı. Axtarışı dəyişin və ya WhatsApp-da soruşun.', 'prev': 'Əvvəlki', 'next': 'Növbəti', 'in.stock.only': 'Yalnız stokda', 'page': 'Səhifə',
  'product.compat': 'Uyğun avtomobillər', 'product.desc': 'Təsvir', 'product.code': 'Anbar Kodu','product.oem': 'OEM', 'related': 'Oxşar məhsullar', 'home': 'Ana səhifə', 'notfound': 'Səhifə tapılmadı', 'back': 'Ana səhifəyə qayıt',
  'about.title': 'Haqqımızda', 'about.text': 'Elxan Avto MMC — Bakı və Sumqayıtda 3 filialı olan avtomobil ehtiyat hissələri mağazalar şəbəkəsidir. Yaponiya və Koreya istehsalı orijinal hissələrlə yanaşı, Avropa markaları üçün də geniş çeşid təqdim edirik.',
  'oils.title': 'Motor yağları', 'faq.page': 'Tez-tez verilən suallar', 'contact.title': 'Əlaqə', 'form.name': 'Adınız', 'form.msg': 'Mesajınız', 'form.send': 'WhatsApp ilə göndər', 'copyright': 'Copyright © Elxan Avto MMC',
  'wa.ask': 'Salam, Elxan Avto saytından yazıram. Sualım var.', 'wa.product': 'Salam, göndərdiyim məhsul ilə maraqlanıram:', 'lang': 'Dil', 'bread.parts': 'Ehtiyat hissələri',
  'loading': 'Yüklənir…', 'error': 'Məlumatı yükləmək mümkün olmadı. Bir az sonra yenidən cəhd edin.', 'retry': 'Yenidən cəhd et',
}
export const dict: Record<Lang, Dict> = { az }
