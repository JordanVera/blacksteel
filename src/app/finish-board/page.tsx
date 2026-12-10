import type { Metadata } from 'next';
import { buildPageMetadata, absoluteUrl, SITE_NAME, SITE_URL } from '@/lib/seo';
import { JsonLd } from '@/components/seo/JsonLd';
import { Container } from '@/components/layout/Container';
import { SectionShell } from '@/components/layout/SectionShell';
import { PageHero } from '@/components/sections/shared/PageHero';
import { FinishBoardStudio } from '@/components/finish-board/FinishBoardStudio';

const TITLE = 'Compose a Finish Board';
const DESCRIPTION =
  'Assemble a private palette of cabinetry, stone, metal, fixtures, lighting, and flooring, then send it with a BLACKSTEEL project inquiry in Houston or Austin.';

export const metadata: Metadata = buildPageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: '/finish-board',
  ogImage: '/images/demo/kitchen-island.jpg',
});

export default function FinishBoardPage() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: TITLE,
          description: DESCRIPTION,
          url: absoluteUrl('/finish-board'),
          publisher: {
            '@type': 'HomeAndConstructionBusiness',
            name: SITE_NAME,
            url: SITE_URL,
          },
        }}
      />
      <PageHero
        index="PALETTE"
        eyebrow="Finish Board"
        title="Compose the materials before the first meeting."
        description="Choose cabinetry, stone, metal, fixtures, lighting, and flooring. The board stays in this browser, can be shared by link, and travels with your project inquiry."
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Finish Board' }]}
      />
      <SectionShell surface="canvas" spacing="spacious">
        <Container>
          <FinishBoardStudio />
        </Container>
      </SectionShell>
    </>
  );
}
