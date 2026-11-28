'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export type Language = 'ar' | 'fr' | 'en';

export interface Translations {
  topNotice: string;
  freeShippingPromo: string;
  navHome: string;
  navCatalog: string;
  navCategories: string;
  navHowItWorks: string;
  cartTitle: string;
  cartEmpty: string;
  cartEmptySub: string;
  shopNow: string;
  subtotal: string;
  deliveryFee: string;
  free: string;
  total: string;
  checkoutBtn: string;
  payOnDeliveryBadge: string;
  codNotice: string;
  addMoreForFree: string;
  freeDeliveryUnlocked: string;
  each: string;
  clearCart: string;
  orderCheckoutTitle: string;
  orderCheckoutSubtitle: string;
  stepDeliveryMethod: string;
  homeDelivery: string;
  homeDeliveryDesc: string;
  storePickup: string;
  storePickupDesc: string;
  alwaysFree: string;
  stepContactDetails: string;
  fullName: string;
  fullNamePlaceholder: string;
  phone: string;
  phonePlaceholder: string;
  phoneHelper: string;
  emailOptional: string;
  emailPlaceholder: string;
  governorateCity: string;
  governorateCityPlaceholder: string;
  deliveryAddress: string;
  deliveryAddressPlaceholder: string;
  notesOptional: string;
  notesPlaceholder: string;
  stepOrderReview: string;
  submitOrderBtn: string;
  teamWillCallYou: string;
  orderSuccessTitle: string;
  orderSuccessBanner: string;
  orderReference: string;
  copyRef: string;
  keepRefNotice: string;
  orderDetails: string;
  customerName: string;
  contactPhone: string;
  deliveryAddressLabel: string;
  paymentMethod: string;
  paymentMethodCod: string;
  itemsOrdered: string;
  continueShopping: string;
  callInHours: string;
  inspectBeforePay: string;
  fastDispatch: string;
  phoneVerified: string;
  searchPlaceholder: string;
  allItems: string;
  sortBy: string;
  sortNewest: string;
  sortFeatured: string;
  sortPriceAsc: string;
  sortPriceDesc: string;
  itemsCount: string;
  noProductsFound: string;
  noProductsSub: string;
  clearFilters: string;
  previous: string;
  next: string;
  pageOf: string;
  addToCart: string;
  addedToCart: string;
  sale: string;
  lowStock: string;
  onlyLeft: string;
  outOfStock: string;
  inStockReady: string;
  quantity: string;
  orderNow: string;
  productDescription: string;
  visualShowcase: string;
  saveAmount: string;
  satisfactionGuaranteed: string;
  relatedProducts: string;
  backToProducts: string;
  heroBadge: string;
  heroDefaultTitle: string;
  heroDefaultSubtitle: string;
  heroExploreCatalog: string;
  heroBrowseCategories: string;
  step1Title: string;
  step1Desc: string;
  step2Title: string;
  step2Desc: string;
  step3Title: string;
  step3Desc: string;
  whySoukna: string;
  whySouknaSubtitle: string;
  currency: string;
  adminPortal: string;
  footerRights: string;
  footerAbout: string;
  customerHotline: string;
}

const dictionaries: Record<Language, Translations> = {
  ar: {
    topNotice: 'التوصيل سريع لكامل ولايات تونس و الدفع عند الاستلام',
    freeShippingPromo: 'توصيل مجاني للطلبات التي تفوق 150 د.ت',
    navHome: 'الرئيسية',
    navCatalog: 'جميع المنتجات',
    navCategories: 'التصنيفات',
    navHowItWorks: 'كيفية الطلب',
    cartTitle: 'سلة المشتريات',
    cartEmpty: 'سلة مشترياتك فارغة',
    cartEmptySub: 'تصفح تشكيلتنا المميزة واختر ما يناسبك بكل سهولة.',
    shopNow: 'تصفح المتجر',
    subtotal: 'المجموع الفرعي',
    deliveryFee: 'مصاريف التوصيل',
    free: 'مجاني',
    total: 'المجموع الكلي',
    checkoutBtn: 'تأكيد الطلب (الدفع عند الاستلام)',
    payOnDeliveryBadge: 'الدفع عند الاستلام',
    codNotice: 'لا تحتاج لأي بطاقة بنكية • الدفع نقداً عند استلام طلبيتك',
    addMoreForFree: 'أضف منتجات بقيمة {amount} د.ت للحصول على توصيل مجاني',
    freeDeliveryUnlocked: '🎉 مبروك! حصلت على توصيل مجاني لباب منزلك',
    each: 'للقطعة',
    clearCart: 'تفريغ السلة',
    orderCheckoutTitle: 'إتمام الطلب السريع',
    orderCheckoutSubtitle: 'بدون تسجيل حساب وبدون بطاقة بنكية. سنتصل بك هاتفياً لتأكيد العنوان وموعد التسليم.',
    stepDeliveryMethod: '1. اختر طريقة التوصيل',
    homeDelivery: 'توصيل إلى باب المنزل',
    homeDeliveryDesc: 'توصيل سريع لكافة ولايات تونس (الدفع نقداً عند الاستلام)',
    storePickup: 'استلام من المحل',
    storePickupDesc: 'استلام طلبيتك مباشرة من نقطة البيع الخاصة بنا',
    alwaysFree: 'مجاني دائماً',
    stepContactDetails: '2. معلومات الاتصال والتوصيل',
    fullName: 'الاسم واللقب',
    fullNamePlaceholder: 'مثال: محمد بن علي',
    phone: 'رقم الهاتف الجوال',
    phonePlaceholder: 'مثال: 55 123 456',
    phoneHelper: 'سيتصل بك فريقنا على هذا الرقم لتأكيد الطلب قبل إرساله.',
    emailOptional: 'البريد الإلكتروني (اختياري)',
    emailPlaceholder: 'example@email.com',
    governorateCity: 'الولاية / المدينة',
    governorateCityPlaceholder: 'مثال: تونس، سوسة، صفاقس، نابل...',
    deliveryAddress: 'عنوان التوصيل (اختياري)',
    deliveryAddressPlaceholder: 'الشارع، رقم المنزل، العمارة أو علامة مميزة...',
    notesOptional: 'ملاحظات إضافية (اختياري)',
    notesPlaceholder: 'أي توجيهات للموزع أو أفضل الأوقات للاتصال بك...',
    stepOrderReview: '3. ملخص ومراجعة الطلب',
    submitOrderBtn: 'تأكيد الطلب الآن',
    teamWillCallYou: 'سيتصل بك فريقنا خلال وقت وجيز لتأكيد الطلب.',
    orderSuccessTitle: 'تم إرسال طلبك بنجاح!',
    orderSuccessBanner: 'سيتصل بك فريقنا هاتفياً لتأكيد الطلب وإرساله.',
    orderReference: 'رقم مرجع الطلب',
    copyRef: 'نسخ الرقم',
    keepRefNotice: 'احتفظ بهذا الرمز لمتابعته عند اتصال الموزع أو خدمة العملاء.',
    orderDetails: 'تفاصيل الطلبية',
    customerName: 'اسم الحريف',
    contactPhone: 'رقم الهاتف',
    deliveryAddressLabel: 'عنوان التوصيل',
    paymentMethod: 'طريقة الدفع',
    paymentMethodCod: 'الدفع نقداً عند الاستلام',
    itemsOrdered: 'المنتجات المطلوبة',
    continueShopping: 'مواصلة التسوق',
    callInHours: 'اتصال لتأكيد الطلب',
    inspectBeforePay: 'عاين طلبيتك قبل الدفع',
    fastDispatch: 'توصيل سريع وموثوق',
    phoneVerified: 'تأكيد هاتفي مباشر',
    searchPlaceholder: 'ابحث عن اسم المنتج...',
    allItems: 'جميع المنتجات',
    sortBy: 'ترتيب حسب',
    sortNewest: 'الأحدث أولاً',
    sortFeatured: 'المميزة أولاً',
    sortPriceAsc: 'السعر: من الأقل للأعلى',
    sortPriceDesc: 'السعر: من الأعلى للأقل',
    itemsCount: 'منتج',
    noProductsFound: 'لم يتم العثور على أي منتج',
    noProductsSub: 'جرب البحث بكلمات أخرى أو اختر تصنيفاً مختلفاً.',
    clearFilters: 'إعادة ضبط الفلاتر',
    previous: 'السابق',
    next: 'التالي',
    pageOf: 'صفحة {page} من {total}',
    addToCart: 'أضف إلى السلة',
    addedToCart: 'تمت الإضافة بنجاح!',
    sale: 'تخفيض',
    lowStock: 'كمية محدودة',
    onlyLeft: 'متبقي {qty} فقط',
    outOfStock: 'نفدت الكمية حالياً',
    inStockReady: 'متوفر وجاهز للشحن الفوري ({qty} متوفرة)',
    quantity: 'الكمية',
    orderNow: 'اطلب الآن مباشرة',
    productDescription: 'وصف ومميزات المنتج',
    visualShowcase: 'صور توضيحية ومواصفات تفصيلية',
    saveAmount: 'وفرت {amount}',
    satisfactionGuaranteed: 'ضمان الجودة ورضا الحرفاء 100%',
    relatedProducts: 'منتجات قد تعجبك أيضاً',
    backToProducts: 'العودة لجميع المنتجات',
    heroBadge: 'دفع نقدي عند الاستلام في كامل تونس',
    heroDefaultTitle: 'تسوق بذكاء وعش أفضل مع سوقنا',
    heroDefaultSubtitle: 'منتجات عالية الجودة، أزياء، إلكترونيات وإكسسوارات مختارة بعناية. اطلب بنقرة واحدة وادفع عند استلام طلبيتك في باب بيتك.',
    heroExploreCatalog: 'تصفح المنتجات الآن',
    heroBrowseCategories: 'استكشف التصنيفات',
    step1Title: 'اختر منتجاتك المفضلة',
    step1Desc: 'تصفح المتجر وأضف ما ترغب به إلى سلة المشتريات بكل بساطة.',
    step2Title: 'املأ العنوان ورقم الهاتف',
    step2Desc: 'أدخل بياناتك بدون الحاجة لإنشاء حساب أو إدخال بطاقة بنكية.',
    step3Title: 'اتصال هاتفي ودفع عند الاستلام',
    step3Desc: 'سنتصل بك لتأكيد الطلب والشحن، وعاين سلعتك وادفع نقداً عند وصولها.',
    whySoukna: 'لماذا تختار سوقنا؟',
    whySouknaSubtitle: 'تجربة تسوق تونسية محلية سلسة وآمنة 100%',
    currency: 'د.ت',
    adminPortal: 'لوحة إدارة المتجر',
    footerRights: 'جميع الحقوق محفوظة.',
    footerAbout: 'سوقنا - متجر إلكتروني تونسي يوفر لك أفضل المنتجات بأسعار مناسبة مع ضمان الدفع عند الاستلام والتوصيل السريع لكافة الولايات.',
    customerHotline: 'خدمة العملاء',
  },
  fr: {
    topNotice: 'التوصيل سريع لكامل ولايات تونس و الدفع عند الاستلام',
    freeShippingPromo: 'Livraison gratuite pour les commandes supérieures à 150 DT',
    navHome: 'Accueil',
    navCatalog: 'Boutique',
    navCategories: 'Catégories',
    navHowItWorks: 'Comment commander',
    cartTitle: 'Votre Panier',
    cartEmpty: 'Votre panier est vide',
    cartEmptySub: 'Découvrez notre collection et choisissez vos articles préférés.',
    shopNow: 'Voir la boutique',
    subtotal: 'Sous-total',
    deliveryFee: 'Frais de livraison',
    free: 'Gratuit',
    total: 'Total',
    checkoutBtn: 'Commander (Paiement à la livraison)',
    payOnDeliveryBadge: 'Paiement à la livraison',
    codNotice: 'Aucune carte requise • Payez en espèces à la réception',
    addMoreForFree: 'Ajoutez {amount} DT de plus pour bénéficier de la livraison gratuite',
    freeDeliveryUnlocked: '🎉 Félicitations ! Livraison gratuite débloquée',
    each: 'l\'unité',
    clearCart: 'Vider le panier',
    orderCheckoutTitle: 'Validation rapide de la commande',
    orderCheckoutSubtitle: 'Sans création de compte ni carte bancaire. Notre équipe vous appellera pour confirmer la livraison.',
    stepDeliveryMethod: '1. Mode de livraison',
    homeDelivery: 'Livraison à domicile',
    homeDeliveryDesc: 'Livraison rapide sur toute la Tunisie (Paiement en espèces à la livraison)',
    storePickup: 'Retrait en magasin',
    storePickupDesc: 'Récupérez votre commande directement à notre comptoir',
    alwaysFree: 'Toujours Gratuit',
    stepContactDetails: '2. Vos Coordonnées et Adresse',
    fullName: 'Nom et Prénom',
    fullNamePlaceholder: 'Ex: Mohamed Ben Ali',
    phone: 'Numéro de téléphone',
    phonePlaceholder: 'Ex: 55 123 456',
    phoneHelper: 'Notre équipe vous contactera sur ce numéro pour confirmer.',
    emailOptional: 'Adresse E-mail (Optionnel)',
    emailPlaceholder: 'exemple@email.com',
    governorateCity: 'Gouvernorat / Ville',
    governorateCityPlaceholder: 'Ex: Tunis, Sousse, Sfax, Nabeul...',
    deliveryAddress: 'Adresse de livraison (Optionnel)',
    deliveryAddressPlaceholder: 'Rue, n° de porte, immeuble ou repère...',
    notesOptional: 'Instructions ou remarques (Optionnel)',
    notesPlaceholder: 'Horaires d\'appel préférés, précisions pour le livreur...',
    stepOrderReview: '3. Récapitulatif de la commande',
    submitOrderBtn: 'Confirmer la commande maintenant',
    teamWillCallYou: 'Notre équipe vous appellera pour confirmer votre commande.',
    orderSuccessTitle: 'Commande envoyée avec succès !',
    orderSuccessBanner: 'Notre équipe vous contactera par téléphone pour confirmer la livraison.',
    orderReference: 'Numéro de référence',
    copyRef: 'Copier',
    keepRefNotice: 'Conservez ce numéro pour le suivi de votre commande.',
    orderDetails: 'Détails de la commande',
    customerName: 'Nom du client',
    contactPhone: 'Téléphone',
    deliveryAddressLabel: 'Adresse de livraison',
    paymentMethod: 'Mode de paiement',
    paymentMethodCod: 'Paiement à la livraison (Espèces)',
    itemsOrdered: 'Articles commandés',
    continueShopping: 'Continuer vos achats',
    callInHours: 'Appel de confirmation',
    inspectBeforePay: 'Vérifiez avant de payer',
    fastDispatch: 'Expédition rapide',
    phoneVerified: 'Confirmation téléphonique',
    searchPlaceholder: 'Rechercher un produit...',
    allItems: 'Tous les produits',
    sortBy: 'Trier par',
    sortNewest: 'Nouveautés',
    sortFeatured: 'Articles en vedette',
    sortPriceAsc: 'Prix : Croissant',
    sortPriceDesc: 'Prix : Décroissant',
    itemsCount: 'produits',
    noProductsFound: 'Aucun produit trouvé',
    noProductsSub: 'Essayez avec un autre mot-clé ou réinitialisez les filtres.',
    clearFilters: 'Réinitialiser les filtres',
    previous: 'Précédent',
    next: 'Suivant',
    pageOf: 'Page {page} sur {total}',
    addToCart: 'Ajouter au panier',
    addedToCart: 'Ajouté avec succès !',
    sale: 'Promo',
    lowStock: 'Stock limité',
    onlyLeft: 'Plus que {qty} en stock',
    outOfStock: 'Rupture de stock',
    inStockReady: 'En stock et prêt à être expédié ({qty} disponibles)',
    quantity: 'Quantité',
    orderNow: 'Commander maintenant',
    productDescription: 'Description & Caractéristiques',
    visualShowcase: 'Démonstrations & Détails en images',
    saveAmount: 'Économisez {amount}',
    satisfactionGuaranteed: 'Garantie de satisfaction et qualité 100%',
    relatedProducts: 'Produits similaires',
    backToProducts: 'Retour à tous les produits',
    heroBadge: 'Paiement à la livraison sur toute la Tunisie',
    heroDefaultTitle: 'Achetez malin, vivez mieux avec Soukna',
    heroDefaultSubtitle: 'Une sélection soignée de vêtements, maroquinerie et accessoires. Commandez en quelques secondes et payez à la livraison.',
    heroExploreCatalog: 'Découvrir la boutique',
    heroBrowseCategories: 'Parcourir les catégories',
    step1Title: 'Choisissez vos articles',
    step1Desc: 'Remplissez votre panier avec vos articles préférés.',
    step2Title: 'Indiquez vos coordonnées',
    step2Desc: 'Sans compte ni carte : entrez votre numéro de téléphone et adresse.',
    step3Title: 'Appel et paiement à la livraison',
    step3Desc: 'Nous vous appelons pour confirmer, vous inspectez le colis et payez à domicile.',
    whySoukna: 'Pourquoi choisir Soukna ?',
    whySouknaSubtitle: 'Une expérience de shopping local 100% sécurisée',
    currency: 'DT',
    adminPortal: 'Espace Administration',
    footerRights: 'Tous droits réservés.',
    footerAbout: 'Soukna - Boutique en ligne tunisienne. Livraison rapide sur tous les gouvernorats et paiement à la réception.',
    customerHotline: 'Service Client',
  },
  en: {
    topNotice: 'التوصيل سريع لكامل ولايات تونس و الدفع عند الاستلام',
    freeShippingPromo: 'Free delivery on orders over 150 DT',
    navHome: 'Home',
    navCatalog: 'Catalog',
    navCategories: 'Categories',
    navHowItWorks: 'How it works',
    cartTitle: 'Shopping Cart',
    cartEmpty: 'Your cart is empty',
    cartEmptySub: 'Explore our curated collection and discover everyday essentials.',
    shopNow: 'Shop Collection',
    subtotal: 'Subtotal',
    deliveryFee: 'Delivery Fee',
    free: 'Free',
    total: 'Total',
    checkoutBtn: 'Place Order (Cash on Delivery)',
    payOnDeliveryBadge: 'Cash on Delivery',
    codNotice: 'No bank card needed • Pay cash upon doorstep arrival',
    addMoreForFree: 'Add {amount} DT more for Free Delivery',
    freeDeliveryUnlocked: '🎉 Congratulations! Free Delivery Unlocked',
    each: 'each',
    clearCart: 'Clear Cart',
    orderCheckoutTitle: 'Quick Order Checkout',
    orderCheckoutSubtitle: 'No account registration or card needed. Our team will call you to confirm order and delivery details.',
    stepDeliveryMethod: '1. Select Delivery Method',
    homeDelivery: 'Home Delivery',
    homeDeliveryDesc: 'Direct to your door across all Tunisian governorates (Cash on delivery)',
    storePickup: 'Store Pickup',
    storePickupDesc: 'Collect your order directly from our store counter',
    alwaysFree: 'Always Free',
    stepContactDetails: '2. Contact & Delivery Details',
    fullName: 'Full Name',
    fullNamePlaceholder: 'e.g. Mohamed Ben Ali',
    phone: 'Phone Number',
    phonePlaceholder: 'e.g. 55 123 456',
    phoneHelper: 'Our team will call this telephone number to confirm.',
    emailOptional: 'Email Address (Optional)',
    emailPlaceholder: 'example@email.com',
    governorateCity: 'Governorate / City',
    governorateCityPlaceholder: 'e.g. Tunis, Sousse, Sfax, Nabeul...',
    deliveryAddress: 'Street Address (Optional)',
    deliveryAddressPlaceholder: 'Street, building, apartment or landmark...',
    notesOptional: 'Order Notes (Optional)',
    notesPlaceholder: 'Delivery instructions, preferred calling hours...',
    stepOrderReview: '3. Order Summary',
    submitOrderBtn: 'Submit Order Now',
    teamWillCallYou: 'Our team will call you to confirm your order.',
    orderSuccessTitle: 'Thank You For Your Order!',
    orderSuccessBanner: 'Our team will call you to confirm your order.',
    orderReference: 'Order Reference Code',
    copyRef: 'Copy Code',
    keepRefNotice: 'Keep this code for your reference when our agent calls you.',
    orderDetails: 'Order Breakdown',
    customerName: 'Customer Name',
    contactPhone: 'Contact Phone',
    deliveryAddressLabel: 'Delivery Address',
    paymentMethod: 'Payment Method',
    paymentMethodCod: 'Cash on Delivery',
    itemsOrdered: 'Items Ordered',
    continueShopping: 'Continue Shopping',
    callInHours: 'Call to confirm',
    inspectBeforePay: 'Inspect before paying',
    fastDispatch: 'Fast local dispatch',
    phoneVerified: 'Direct phone confirmation',
    searchPlaceholder: 'Search product by name...',
    allItems: 'All Items',
    sortBy: 'Sort by',
    sortNewest: 'Newest Arrivals',
    sortFeatured: 'Featured First',
    sortPriceAsc: 'Price: Low to High',
    sortPriceDesc: 'Price: High to Low',
    itemsCount: 'items',
    noProductsFound: 'No products found',
    noProductsSub: 'Try searching with different keywords or clear your filters.',
    clearFilters: 'Clear All Filters',
    previous: 'Previous',
    next: 'Next',
    pageOf: 'Page {page} of {total}',
    addToCart: 'Add to Cart',
    addedToCart: 'Added to Cart!',
    sale: 'Sale',
    lowStock: 'Low Stock',
    onlyLeft: 'Only {qty} left',
    outOfStock: 'Sold Out',
    inStockReady: 'In Stock & Ready for Dispatch ({qty} available)',
    quantity: 'Quantity',
    orderNow: 'Order Now',
    productDescription: 'Product Description & Features',
    visualShowcase: 'Demonstrations & Visual Details',
    saveAmount: 'Save {amount}',
    satisfactionGuaranteed: '100% Satisfaction & Quality Guarantee',
    relatedProducts: 'Related Products',
    backToProducts: 'Back to all products',
    heroBadge: 'Cash on delivery across all Tunisia',
    heroDefaultTitle: 'Shop Smart, Live Better with Soukna',
    heroDefaultSubtitle: 'Curated garments, leather accessories, and everyday essentials. Order in seconds and pay cash upon doorstep delivery.',
    heroExploreCatalog: 'Shop Collection',
    heroBrowseCategories: 'Browse Categories',
    step1Title: 'Select Your Items',
    step1Desc: 'Browse our catalog and add your favorite items to your shopping cart.',
    step2Title: 'Provide Phone & Address',
    step2Desc: 'No card or account needed: just provide your contact number and address.',
    step3Title: 'Phone Call & Pay on Delivery',
    step3Desc: 'We call you to confirm dispatch. Inspect your items and pay cash on delivery.',
    whySoukna: 'Why Choose Soukna?',
    whySouknaSubtitle: 'Safe, effortless, and verified local shopping',
    currency: 'DT',
    adminPortal: 'Store Admin Area',
    footerRights: 'All rights reserved.',
    footerAbout: 'Soukna - Local Tunisian online shopping. Fast delivery to all governorates and cash on delivery.',
    customerHotline: 'Customer Hotline',
  },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
  isRtl: boolean;
  formatPrice: (price: number) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>('ar'); // Default is Arabic as requested

  useEffect(() => {
    try {
      const stored = localStorage.getItem('soukna_lang') as Language;
      if (stored && (stored === 'ar' || stored === 'fr' || stored === 'en')) {
        setLanguageState(stored);
      } else {
        setLanguageState('ar');
        localStorage.setItem('soukna_lang', 'ar');
      }
    } catch {
      setLanguageState('ar');
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem('soukna_lang', lang);
    } catch {}
  };

  const isRtl = language === 'ar';

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
      document.documentElement.lang = language;
    }
  }, [language, isRtl]);

  const t = dictionaries[language] || dictionaries.ar;

  const formatPrice = (price: number): string => {
    const formatted = Number(price).toFixed(2);
    if (language === 'ar') {
      return `${formatted} ${t.currency}`;
    }
    return `${formatted} ${t.currency}`;
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t,
        isRtl,
        formatPrice,
      }}
    >
      <div dir={isRtl ? 'rtl' : 'ltr'} className={isRtl ? 'font-arabic' : 'font-sans'}>
        {children}
      </div>
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
