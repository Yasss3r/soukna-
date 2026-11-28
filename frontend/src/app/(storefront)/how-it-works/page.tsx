'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ShoppingBag,
  PhoneCall,
  Truck,
  ShieldCheck,
  CheckCircle2,
  HelpCircle,
  ChevronDown,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  MapPin,
  Clock,
  Banknote
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { Button } from '@/components/ui/Button';

export default function HowItWorksPage() {
  const { t, isRtl, language } = useLanguage();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const steps = [
    {
      step: '01',
      title: language === 'ar' ? 'تصفح واختر ما يناسبك' : language === 'fr' ? 'Choisissez vos articles' : 'Choose your items',
      subtitle:
        language === 'ar'
          ? 'لا داعي لإنشاء حساب أو تذكر كلمات مرور. تصفح صور وتفاصيل المنتجات وأضف ما يعجبك لسلة التسوق بنقرة واحدة.'
          : language === 'fr'
          ? 'Pas besoin de créer un compte. Parcourez nos produits et ajoutez vos coups de cœur au panier.'
          : 'No account needed. Browse products and add items to your cart in one tap.',
      icon: ShoppingBag,
      tag: language === 'ar' ? 'بدون تسجيل حساب' : 'Sans inscription',
    },
    {
      step: '02',
      title: language === 'ar' ? 'أدخل معلومات التوصيل البسيطة' : language === 'fr' ? 'Remplissez vos coordonnées' : 'Fill simple delivery info',
      subtitle:
        language === 'ar'
          ? 'فقط الاسم، رقم الهاتف، الولاية التونسية والعنوان. استمارة سريعة تستغرق أقل من 30 ثانية.'
          : language === 'fr'
          ? 'Nom, numéro de téléphone et ville de livraison. Un formulaire rapide en moins de 30 secondes.'
          : 'Just your name, phone number, and delivery address. Takes under 30 seconds.',
      icon: MapPin,
      tag: language === 'ar' ? 'في أقل من 30 ثانية' : 'Ultra rapide',
    },
    {
      step: '03',
      title: language === 'ar' ? 'تأكيد هاتفي مباشر من فريقنا' : language === 'fr' ? 'Confirmation téléphonique' : 'Direct phone confirmation',
      subtitle:
        language === 'ar'
          ? 'يتصل بك فريق خدمة العملاء هاتفياً لتأكيد الطلبية، التحقق من المقاسات أو الألوان، وضبط موعد التسليم الأنسب لك.'
          : language === 'fr'
          ? 'Notre équipe vous appelle pour confirmer la commande et fixer le créneau de livraison idéal.'
          : 'Our support team calls you directly to confirm your order and schedule delivery.',
      icon: PhoneCall,
      tag: language === 'ar' ? 'تواصل شخصي وموثوق' : 'Contact direct',
    },
    {
      step: '04',
      title: language === 'ar' ? 'عاين طلبيتك وادفع عند الاستلام' : language === 'fr' ? 'Payez à la livraison en espèces' : 'Inspect & Pay Cash on Delivery',
      subtitle:
        language === 'ar'
          ? 'يصلك الموزع لباب منزلك أينما كنت في تونس. افتح الطرد، عاين منتجاتك واطمئن لجودتها ثم ادفع نقداً بكل أمان.'
          : language === 'fr'
          ? 'Livraison à domicile partout en Tunisie. Vérifiez vos articles avant de payer en espèces.'
          : 'Delivery to your doorstep anywhere in Tunisia. Inspect your package before paying cash.',
      icon: Banknote,
      tag: language === 'ar' ? 'أمان وثقة 100%' : '100% Confiance',
    },
  ];

  const faqs = [
    {
      q: language === 'ar' ? 'هل أحتاج لبطاقة بنكية للشراء من سوقنا؟' : 'Ai-je besoin d’une carte bancaire ?',
      a:
        language === 'ar'
          ? 'لا، إطلاقاً! جميع مشترياتك من متجر سوقنا تتم بنظام الدفع نقداً عند الاستلام (Paiement à la livraison). لن تدفع أي مليم حتى يصلك الطرد لباب منزلك.'
          : 'Non, absolument pas ! Tous vos achats sont réglés en espèces à la réception de votre colis.',
    },
    {
      q: language === 'ar' ? 'كم يستغرق التوصيل لكامل ولايات تونس؟' : 'Quel est le délai de livraison ?',
      a:
        language === 'ar'
          ? 'يتم تسليم الطلبات خلال 24 إلى 48 ساعة في تونس الكبرى ومعظم المدن الكبرى، وخلال 48 إلى 72 ساعة كحد أقصى لبقية ولايات الجمهورية التونسية الـ 24.'
          : 'Les livraisons s’effectuent en 24 à 48 heures dans le Grand Tunis et 48 à 72 heures pour toutes les autres régions de Tunisie.',
    },
    {
      q: language === 'ar' ? 'هل يمكنني فتح الطرد ومعاينته قبل دفع ثمنه؟' : 'Puis-je vérifier mon colis avant de payer ?',
      a:
        language === 'ar'
          ? 'نعم بكل تأكيد! يحق لك فتح الطرد بحضور عون التوصيل لمعاينة المنتجات والتأكد من مطابقتها قبل الدفع.'
          : 'Oui, tout à fait ! Vous avez le droit d’inspecter vos articles en présence du livreur avant de régler.',
    },
    {
      q: language === 'ar' ? 'كم تبلغ مصاريف التوصيل؟' : 'Quels sont les frais de livraison ?',
      a:
        language === 'ar'
          ? 'مصاريف التوصيل ثابتة وهي 7.00 د.ت لكامل ولايات تونس بدون استثناء. والتوصيل مجاني بالكامل لأي طلبية تفوق قيمتها 150 د.ت.'
          : 'Les frais de livraison sont fixes à 7 DT pour toute la Tunisie, et gratuits pour toute commande supérieure à 150 DT.',
    },
    {
      q: language === 'ar' ? 'ماذا لو أردت استبدال منتج أو تغيير المقاس؟' : 'Comment se passe l’échange d’un article ?',
      a:
        language === 'ar'
          ? 'يمكنك التواصل معنا عبر الهاتف أو الواتساب خلال 3 أيام من الاستلام وسنقوم بجدولة استبدال فوري بكل رحابة صدر.'
          : 'Contactez notre service client par téléphone sous 3 jours pour organiser un échange rapide.',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-16 space-y-12 sm:space-y-20">
      {/* Hero Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-lime text-brand-black text-xs font-black uppercase tracking-wider shadow-sm">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{language === 'ar' ? 'دليل الشراء البسيط' : 'Guide d’achat'}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-brand-black">
          {language === 'ar' ? 'كيف تتم عملية الشراء والتوصيل؟' : 'Comment ça fonctionne ?'}
        </h1>
        <p className="text-sm sm:text-base lg:text-lg text-neutral-600 font-medium">
          {language === 'ar'
            ? 'صممنا تجربة تسوق مريحة تحترم خصوصيتك: بدون بطاقة بنكية، بدون كلمات مرور، ومعاينة تامة قبل الدفع نقداً عند استلام طلبيتك.'
            : 'Une expérience simple et 100% sécurisée : sans compte, confirmation par téléphone et paiement en espèces à la livraison.'}
        </p>
      </div>

      {/* 4 Steps Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
        {steps.map((st) => {
          const Icon = st.icon;
          return (
            <div
              key={st.step}
              className="relative p-6 sm:p-8 rounded-3xl bg-white border border-neutral-200 shadow-card flex flex-col justify-between gap-6 hover:border-brand-black transition-colors"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="w-12 h-12 rounded-2xl bg-brand-stone flex items-center justify-center text-brand-black flex-shrink-0">
                  <Icon className="w-6 h-6 text-brand-black" />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-brand-stone/60 text-neutral-700">
                    {st.tag}
                  </span>
                  <span className="text-3xl sm:text-4xl font-black text-neutral-200">
                    {st.step}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-lg sm:text-xl font-black text-brand-black">
                  {st.title}
                </h3>
                <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                  {st.subtitle}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Reassurance Feature Highlights */}
      <div className="rounded-3xl sm:rounded-4xl bg-brand-stone/50 border border-brand-stone p-6 sm:p-10 lg:p-12">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 text-center">
          <div className="p-4 rounded-2xl bg-white/80 space-y-2 shadow-sm">
            <Truck className="w-6 h-6 text-brand-black mx-auto" />
            <div className="font-extrabold text-xs sm:text-sm text-brand-black">
              {language === 'ar' ? '24 ولاية تونسية' : '24 Gouvernorats'}
            </div>
            <div className="text-[11px] text-neutral-500">
              {language === 'ar' ? 'توصيل سريع لباب المنزل' : 'Livraison express à domicile'}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white/80 space-y-2 shadow-sm">
            <ShieldCheck className="w-6 h-6 text-brand-black mx-auto" />
            <div className="font-extrabold text-xs sm:text-sm text-brand-black">
              {language === 'ar' ? 'عاين قبل الدفع' : 'Vérifiez avant de payer'}
            </div>
            <div className="text-[11px] text-neutral-500">
              {language === 'ar' ? 'اطمئن لجودة مشترياتك' : 'Colis vérifié sur place'}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white/80 space-y-2 shadow-sm">
            <PhoneCall className="w-6 h-6 text-brand-black mx-auto" />
            <div className="font-extrabold text-xs sm:text-sm text-brand-black">
              {language === 'ar' ? 'تأكيد هاتفي' : 'Confirmation par appel'}
            </div>
            <div className="text-[11px] text-neutral-500">
              {language === 'ar' ? 'اتصال مباشر للتنسيق' : 'Nos conseillers vous contactent'}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white/80 space-y-2 shadow-sm">
            <Banknote className="w-6 h-6 text-brand-black mx-auto" />
            <div className="font-extrabold text-xs sm:text-sm text-brand-black">
              {language === 'ar' ? 'دفع نقداً عند الاستلام' : 'Paiement en espèces'}
            </div>
            <div className="text-[11px] text-neutral-500">
              {language === 'ar' ? 'بدون أي بطاقة بنكية' : 'Pas de paiement en ligne requis'}
            </div>
          </div>
        </div>
      </div>

      {/* Frequently Asked Questions */}
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-neutral-500">
            <HelpCircle className="w-4 h-4 text-brand-lime" />
            <span>{language === 'ar' ? 'إجابات على استفساراتكم' : 'FAQ'}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-brand-black">
            {language === 'ar' ? 'الأسئلة الشائعة' : 'Questions Fréquentes'}
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl bg-white border border-neutral-200 overflow-hidden transition-all shadow-sm"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-start hover:bg-neutral-50 transition-colors"
                >
                  <span className="font-bold text-xs sm:text-sm text-brand-black">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-neutral-500 flex-shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 pb-5 sm:px-5 sm:pb-5 text-xs sm:text-sm text-neutral-600 leading-relaxed border-t border-neutral-100 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="rounded-3xl sm:rounded-4xl bg-brand-lime p-8 sm:p-12 text-center text-brand-black space-y-4 shadow-float">
        <h3 className="text-2xl sm:text-3xl font-black">
          {language === 'ar' ? 'جاهز لتجربة تسوق ذكية ومريحة؟' : 'Prêt à commander en toute simplicité ?'}
        </h3>
        <p className="text-xs sm:text-sm text-neutral-800 max-w-lg mx-auto font-medium">
          {language === 'ar'
            ? 'تصفح منتجاتنا الآن، اطلب بضغطة زر، وفريقنا سيتكفل بالباقي.'
            : 'Explorez nos articles et passez votre commande dès maintenant.'}
        </p>
        <div className="pt-2">
          <Link href="/products">
            <Button variant="primary" size="lg" className="font-extrabold shadow-lg">
              <span>{t.shopNow}</span>
              <ArrowIcon className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
