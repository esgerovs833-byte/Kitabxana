import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const INFO_CONTENT: Record<
  string,
  { title: string; subtitle: string; paragraphs: string[] }
> = {
  catdirilma: {
    title: 'Çatdırılma şərtləri',
    subtitle: 'Bakı və Azərbaycanın bütün bölgələrinə etibarlı kitab çatdırılması',
    paragraphs: [
      'Bakı şəhəri daxilində sifarişlər 1–2 iş günü ərzində kuryer vasitəsilə ünvanınıza çatdırılır. 50 ₼ və üzəri sifarişlərdə Bakı daxili çatdırılma ödənişsizdir; 50 ₼-dan aşağı sifarişlər üçün standart çatdırılma haqqı 4.00 ₼ təşkil edir.',
      'Sumqayıt, Gəncə və digər rayonlara çatdırılma Azərpoçt və ya tərəfdaş ekspress poçt xidmətləri vasitəsilə 3–5 iş günü ərzində həyata keçirilir.',
      'Hər bir kitab zədələnmədən qorunması üçün xüsusi kraft kağız və qoruyucu qablaşdırmada göndərilir.',
    ],
  },
  qaytarma: {
    title: 'Geri qaytarma siyasəti',
    subtitle: 'Oxucu məmnuniyyəti və şəffaf dəyişdirmə qaydaları',
    paragraphs: [
      'Çap xətası, cild zədələnməsi və ya yanlış kitab göndərilməsi hallarında sifarişi təhvil aldığınız gündən etibarən 14 təqvim günü ərzində ödənişsiz olaraq dəyişdirə və ya geri qaytara bilərsiniz.',
      'Geri qaytarılacaq kitab oxunmamış, səhifələri qatlanmamış və ilkin əmtəə görünüşü qorunmuş vəziyyətdə olmalıdır.',
      'Müraciət üçün info@kitablaralemi.az ünvanına sifariş nömrənizi göndərməyiniz kifayətdir.',
    ],
  },
  mexfilik: {
    title: 'Məxfilik siyasəti',
    subtitle: 'Şəxsi məlumatların qorunması prinsipləri',
    paragraphs: [
      'Kitablar Aləmi istifadəçilərinin ad, e-poçt, telefon və çatdırılma ünvanı kimi şəxsi məlumatlarını yalnız sifarişlərin icrası və istifadəçi hesabının idarə olunması məqsədilə saxlayır.',
      'Şəxsi məlumatlarınız üçüncü tərəflərə ötürülmür və ya satılmır. Ödəniş zamanı bank kartı məlumatlarınız təhlükəsiz protokollarla qorunur.',
      'İstənilən vaxt şəxsi kabinetinizdən məlumatlarınızı yeniləyə və ya hesabınızın silinməsi üçün müraciət edə bilərsiniz.',
    ],
  },
  elaqe: {
    title: 'Əlaqə və kitabxana ünvanı',
    subtitle: 'Sual, təklif və korporativ əməkdaşlıq üçün bizimlə əlaqə saxlayın',
    paragraphs: [
      'Kitablar Aləmi mərkəzi salonu: Bakı şəhəri, Səbail rayonu, Nizami küçəsi 42.',
      'İş saatları: Bazar ertəsi – Şənbə, 10:00 – 21:00; Bazar, 11:00 – 19:00.',
      'Telefon: +994 12 492 00 00 · E-poçt: info@kitablaralemi.az',
    ],
  },
};

export function InfoPage() {
  const { topic = 'elaqe' } = useParams<{ topic: string }>();
  const content = INFO_CONTENT[topic] || INFO_CONTENT.elaqe;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm text-[#777264] hover:text-[#702D3D] mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Ana səhifəyə qayıt</span>
      </Link>

      <article className="bg-[#FAF6ED] border border-[#B69A65]/55 p-8 sm:p-12 space-y-5">
        <p className="text-xs tracking-[0.18em] uppercase text-[#702D3D]">
          Kitablar Aləmi Məlumat Mərkəzi
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#29271F]">
          {content.title}
        </h1>
        <p className="font-editorial italic text-base text-[#48583B]">
          {content.subtitle}
        </p>
        <div className="w-16 h-px bg-[#B69A65]" />
        <div className="space-y-4 font-editorial text-base text-[#29271F]/90 leading-relaxed">
          {content.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </article>
    </div>
  );
}
