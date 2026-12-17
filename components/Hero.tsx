import Image from "next/image";
import Link from "next/link";
import { getClinic } from "@/lib/content";

const clinic = getClinic();
const phoneHref = `tel:${clinic.contact.phoneE164}`;

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-300 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-900 rounded-md";

export function Hero() {
  return (
    <section className="relative flex min-h-[70vh] bg-gray-900 items-center sm:min-h-[min(calc(100vh-65px),960px)]">
      <div className="absolute inset-y-0 right-0 w-full lg:w-[68%]">
        <Image
          src="/content/image/Hero_img.png"
          alt="Fysioterapi og behandling hos Helse i Centrum i Bergen"
          fill
          className="object-cover lg:object-right"
          priority
          sizes="(min-width: 1024px) 68vw, 100vw"
        />
        <div
          className="absolute inset-0 bg-gray-900/60 lg:bg-transparent lg:bg-gradient-to-r lg:from-gray-900 lg:via-gray-900/40 lg:to-gray-900/10"
          aria-hidden="true"
        />
      </div>
      <div className="relative mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <p className="text-base font-semibold text-white/90 sm:text-lg lg:text-xl 2xl:text-2xl">
          {clinic.name}
        </p>
        <h1 className="mt-2 max-w-xl text-balance text-4xl font-bold tracking-tight text-white sm:text-5xl sm:[@media(max-height:480px)]:max-w-2xl sm:[@media(max-height:480px)]:text-3xl lg:mt-3 lg:max-w-2xl lg:text-6xl 2xl:max-w-3xl 2xl:text-7xl">
          Fysioterapi og manuellterapi i Bergen sentrum
        </h1>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-white/90 sm:text-lg lg:mt-6 lg:text-xl lg:leading-relaxed 2xl:max-w-2xl 2xl:text-2xl 2xl:leading-relaxed">
          {clinic.heroShortIntro ?? `${clinic.summary} Sentral beliggenhet i Bergen sentrum – kort vei fra kollektivtransport.`}
        </p>
        <div className="mt-6 flex flex-col gap-4 sm:mt-8 sm:flex-row sm:gap-4 lg:mt-10">
          <Link
            href="/terapeuter"
            className={`inline-flex items-center justify-center rounded-lg bg-primary-600 px-6 py-3 text-base font-semibold text-white transition lg:px-8 lg:py-4 lg:text-lg hover:bg-primary-700 ${focusRing}`}
          >
            Bestill time
          </Link>
          <a
            href={phoneHref}
            className={`inline-flex items-center justify-center rounded-lg border border-white/80 bg-white/5 px-6 py-3 text-base font-semibold text-white transition lg:px-8 lg:py-4 lg:text-lg hover:bg-white/10 ${focusRing}`}
          >
            Ring {clinic.contact.phoneDisplay}
          </a>
        </div>
      </div>
    </section>
  );
}
