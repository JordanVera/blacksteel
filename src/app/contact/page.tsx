import type { Metadata } from "next";
import Link from "next/link";
import { buildPageMetadata } from "@/lib/seo";
import { SITE_CONFIG } from "@/content/site";
import { BUSINESS_PROFILE, telephoneHref } from "@/content/business";
import { Container } from "@/components/layout/Container";
import { SectionShell } from "@/components/layout/SectionShell";
import { PageHero } from "@/components/sections/shared/PageHero";
import { SpotlightBeams } from "@/components/aceternity/SpotlightBeams";
import { InquiryWizard } from "@/components/forms/inquiry/InquiryWizard";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact a Houston & Austin Remodeling Contractor",
  description:
    "Begin a private conversation with BLACKSTEEL Construction & Remodeling regarding luxury residential remodeling, custom construction, or general contracting in Houston or Austin, Texas.",
  path: "/contact",
});

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ board?: string | string[] }>;
}) {
  const params = await searchParams;
  const boardToken = Array.isArray(params.board) ? params.board[0] : params.board;
  const photoUploadsEnabled = Boolean(
    process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID,
  );

  return (
    <>
      <PageHero
        index="INQUIRY"
        eyebrow="Start a Conversation"
        title="Let's discuss your space."
        description="Share the contours of your renovation, structural addition, or build-out. Our principals review every inquiry personally and follow up to arrange an initial consultation."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Contact" }]}
      />

      <SectionShell surface="canvas" spacing="spacious">
        <Container>
          <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-16">
            <aside className="order-2 space-y-10 lg:order-1 lg:col-span-4">
              <div className="space-y-4">
                <p className="eyebrow-label text-[#5C5B58] dark:text-[#A7A6A3]">
                  What Happens Next
                </p>
                <ol className="divide-y divide-[#17191B]/12 border-y border-[#17191B]/12 dark:divide-[#A7A6A3]/20 dark:border-[#A7A6A3]/20">
                  {[
                    {
                      step: "01",
                      title: "Principal Review",
                      body: "Your project brief is reviewed directly by BLACKSTEEL leadership—never routed to a call center.",
                    },
                    {
                      step: "02",
                      title: "Introductory Call",
                      body: "We align on your architectural vision, neighborhood context, design status, and schedule goals.",
                    },
                    {
                      step: "03",
                      title: "On-Site Walkthrough",
                      body: "For qualified scopes in Houston and Austin, we visit the property to evaluate structure and feasibility.",
                    },
                  ].map((item) => (
                    <li key={item.step} className="flex gap-5 py-5">
                      <span className="font-mono text-sm tabular-nums text-[#5C5B58] dark:text-[#A7A6A3]">
                        [{item.step}]
                      </span>
                      <div className="space-y-1">
                        <h2 className="font-display text-lg font-semibold tracking-[-0.02em]">
                          {item.title}
                        </h2>
                        <p className="text-sm leading-[1.68] text-[#34383C] dark:text-[#D8D5CF]">
                          {item.body}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="glass-surface space-y-5 p-7">
                <p className="eyebrow-label text-[#5C5B58] dark:text-[#A7A6A3]">
                  Studio Details · Owner Confirmation Required
                </p>
                <dl className="space-y-4 text-sm">
                  <div>
                    <dt className="text-[11px] uppercase tracking-[0.16em] text-[#5C5B58] dark:text-[#A7A6A3]">
                      Markets Served
                    </dt>
                    <dd className="mt-1 font-medium">
                      {SITE_CONFIG.contactPlaceholders.marketsLabel}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] uppercase tracking-[0.16em] text-[#5C5B58] dark:text-[#A7A6A3]">
                      Direct Line
                    </dt>
                    <dd className="mt-1 text-[#34383C] dark:text-[#D8D5CF]">
                      {BUSINESS_PROFILE.telephone ? (
                        <a
                          href={telephoneHref(BUSINESS_PROFILE.telephone)}
                          className="underline-offset-4 hover:underline"
                        >
                          {BUSINESS_PROFILE.telephone}
                        </a>
                      ) : (
                        SITE_CONFIG.contactPlaceholders.phoneLabel
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] uppercase tracking-[0.16em] text-[#5C5B58] dark:text-[#A7A6A3]">
                      Email
                    </dt>
                    <dd className="mt-1 text-[#34383C] dark:text-[#D8D5CF]">
                      {BUSINESS_PROFILE.email ? (
                        <a
                          href={`mailto:${BUSINESS_PROFILE.email}`}
                          className="underline-offset-4 hover:underline"
                        >
                          {BUSINESS_PROFILE.email}
                        </a>
                      ) : (
                        SITE_CONFIG.contactPlaceholders.emailLabel
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] uppercase tracking-[0.16em] text-[#5C5B58] dark:text-[#A7A6A3]">
                      Consultations
                    </dt>
                    <dd className="mt-1 text-[#34383C] dark:text-[#D8D5CF]">
                      {SITE_CONFIG.contactPlaceholders.hoursLabel}
                    </dd>
                  </div>
                </dl>

                <div className="flex flex-wrap items-center gap-4 border-t border-[#17191B]/12 pt-4 text-xs uppercase tracking-[0.18em] dark:border-[#A7A6A3]/20">
                  <Link href="/locations/houston" className="underline-offset-4 hover:underline">
                    Houston Market
                  </Link>
                  <span className="opacity-35">/</span>
                  <Link href="/locations/austin" className="underline-offset-4 hover:underline">
                    Austin Market
                  </Link>
                  <span className="opacity-35">/</span>
                  <Link href="/finish-board" className="underline-offset-4 hover:underline">
                    Finish Board
                  </Link>
                </div>
              </div>
            </aside>

            <div className="relative order-1 lg:order-2 lg:col-span-8">
              <SpotlightBeams idPrefix="inquiry" className="opacity-35" />
              <div className="relative z-10">
                <InquiryWizard
                  initialBoardToken={boardToken}
                  photoUploadsEnabled={photoUploadsEnabled}
                />
              </div>
            </div>
          </div>
        </Container>
      </SectionShell>
    </>
  );
}
