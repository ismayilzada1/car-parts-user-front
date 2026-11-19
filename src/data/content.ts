import type {  Branch, Faq, Review } from './types'
export const PHONE = '+994 99 213 30 99'
export const EMAIL = 'info@elxanavto.az'
export const branches: Branch[] = [
  { name: { az: 'Elit filialı' }, address: 'Əcəmi Naxçıvani 169, “Elit” T/M qarşısı, Bakı', phone: PHONE, map: 'https://maps.app.goo.gl/DJ8CCw6mVNTwMpYDA' },
  { name: { az: 'Çobanzadə filialı' }, address: 'Bəkir Çobanzadə 21, Bakı', phone: PHONE, map: 'https://maps.app.goo.gl/ACWc919rYn6jkX1Y8' },
]
export const reviews: Review[] = [
  { name: 'Elxan Xanlarov', text: { az: 'Mən 5-6 dükana Elantra üçün şaravoy və sancağı maraqlandım. Sonunda dünən Elxan Avto dükanın həm firma həm də çox münasib qiymətə aldım.' } },
  { name: 'Vüqar Bünyatzadə', text: { az: 'Axtardığım ehtiyat hissəsini ən münasib qiymətə, zəmanətlə Elxan Avtodan tapdım. Həm məhsulları çox keyfiyyətlidir həm də hər sualı cavablayırlar.' } },
  { name: 'Ülvi Əhmədov', text: { az: 'Maşınımı alan gündən etibar edib, rahatlıqla detal aldığım tək ünvansınız. İnanıram ki buna görə də hər biri uzun ömürlü olur. Hər kəsə tövsiyyə edirəm.' } },
]
/** Kept for the (currently disabled) blog posts below. */
export const para = (az: string, ru: string) => ({ az, ru })
// export const posts: BlogPost[] = [
//   { slug: 'avtomobil-sahiblerine-sad-xeber', date: '2026-02-10', tag: { az: 'Kampaniyalar' },
//     title: { az: 'Avtomobil sahiblərinə ŞAD XƏBƏR' },
//     excerpt: { az: 'Elxan Avtodan alınan orijinal əyləc bəndlərinə 30 000 km zəmanət verilir.' },
//     body: [para('Elxan Avto müştərilərinə yeni zəmanət proqramını təqdim edir. Orijinal əyləc bəndlərinə 30 000 km zəmanət verilir.', 'Elxan Avto представляет новую гарантийную программу. На оригинальные тормозные колодки действует гарантия 30 000 км.'),
//       para('Zəmanət şərtləri barədə ətraflı məlumat üçün filiallarımıza müraciət edin və ya WhatsApp-da yazın.', 'Подробности гарантии уточняйте в филиалах или в WhatsApp.')] },
//   { slug: 'rayonlar-uzre-masin-seriyalari-tam-siyahi-ve-kodlar', date: '2026-01-22', tag: { az: 'Məlumat' },
//     title: { az: 'Rayonlar Üzrə Maşın Seriyaları – Tam Siyahı və Kodlar' },
//     excerpt: { az: 'Avtomobil seriya nömrələrinin ilk iki rəqəmi maşının hansı rayonda qeydiyyatda olduğunu bildirir.' },
//     body: [para('Azərbaycanda avtomobil nömrələrinin ilk iki rəqəmi qeydiyyat rayonunu göstərir. Məsələn, 10, 77, 90 – Bakı; 20 – Sumqayıt.', 'В Азербайджане первые две цифры номера указывают район регистрации. Например, 10, 77, 90 — Баку; 20 — Сумгаит.')] },
//   { slug: 'taksi-ucun-en-yaxsi-masinlar-2026', date: '2026-01-05', tag: { az: 'Tövsiyələr' },
//     title: { az: 'Taksi üçün ən yaxşı maşınlar - 2026' },
//     excerpt: { az: 'Taksi üçün ən əlverişli maşınlar hansılardır və nələrə diqqət yetirməli?' },
//     body: [para('Taksi üçün yanacaq sərfiyyatı, ehtiyat hissələrinin əlçatanlığı və etibarlılıq əsas meyarlardır. Toyota Prius, Hyundai Elantra və Kia Rio ən populyar seçimlərdir.', 'Для такси главные критерии — расход топлива, доступность запчастей и надёжность. Самые популярные варианты: Toyota Prius, Hyundai Elantra и Kia Rio.')] },
//   { slug: 'range-rover-yanacaq-serfiyyati', date: '2025-12-18', tag: { az: 'Araşdırma' },
//     title: { az: 'Range Rover Yanacaq Sərfiyyatı' },
//     excerpt: { az: 'Range Rover yanacaq sərfiyyatı necədir? Mövzunu detalları ilə araşdırdıq.' },
//     body: [para('Range Rover-in sərfiyyatı mühərrik növündən, yürüşdən və sürüş tərzindən asılıdır. Şəhərdə orta hesabla 14–18 L/100 km nəzərdə tutulur.', 'Расход Range Rover зависит от двигателя, пробега и стиля езды. В городе в среднем 14–18 л/100 км.')] },
// ]
export const faqs: Faq[] = [
  { q: { az: 'Niyə Elxan Avto?' }, a: { az: 'Elxan Avto – minlərlə ehtiyat hissəsini bir arada təqdim edən etibarlı mağazadır. Geniş çeşid, sərfəli qiymətlər, zəmanət və etibarlı xidmət. Hazırda Bakı və Sumqayıtda 3 filialımızla xidmətinizdəyik.' } },
  { q: { az: 'Maşın ehtiyat hissələri üçün zəmanət verilir?' }, a: { az: 'Bəli, bir çox ehtiyat hissəsi zəmanətlə təklif olunur. Zəmanət müddəti və şərtləri məhsul səhifəsində qeyd edilir.' } },
  { q: { az: 'Sifariş etdiyim hissə neçə günə çatdırılır?' }, a: { az: 'Əksər hissələr sifariş günü ərzində çatdırılır. Bölgələrə və mövcudluğa görə müddət dəyişə bilər.' } },
  { q: { az: 'Hansı məhsulları təqdim edirsiniz?' }, a: { az: 'Müxtəlif marka və modellərə uyğun ehtiyat hissələri, mühərrik yağları, süspansiyon və əyləc sistemləri. Həm orijinal, həm də uyğun alternativ hissələr mövcuddur.' } },
  { q: { az: 'Hansı markaların ehtiyat hissələrini satırsınız?' }, a: { az: 'Yaponiya (Nissan, Infiniti, Toyota, Lexus, Mitsubishi), Koreya (Hyundai, Kia), həmçinin BMW, Land Rover, Mercedes, Opel və Chevrolet.' } },
  { q: { az: 'Kreditlə almaq mümkündür?' }, a: { az: 'Bəli, minimum 100 AZN məbləğində 18 ayadək faizsiz daxili kredit, həmçinin BirBank ilə kredit imkanı var.' } },
]

/** Quick-search shortcuts on the home page (they only prefill the catalog search). */
export const popularSearches = [
  { label: 'Motor yağları', q: 'yağ' }, { label: 'Nakladka', q: 'əyləc bəndi' }, { label: 'Amortizator', q: 'amortizator' },
  { label: 'Qranat', q: 'qranat' }, { label: 'Klapan', q: 'klapan' }, { label: 'Sveca', q: 'şam' }, { label: 'Termostat', q: 'termostat' },
]
