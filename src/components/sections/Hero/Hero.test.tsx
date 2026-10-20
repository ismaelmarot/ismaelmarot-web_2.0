import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { getCssForElement } from '@/test-utils/css';
import { Hero } from './Hero';
import type { HeroProps } from './Hero';

describe('Hero', () => {
  const defaultProps: HeroProps = {
    name: 'Ismael Marot',
    title: 'Web Developer',
    tagline: 'Building beautiful, functional web experiences.',
    cta: { label: 'View Projects', href: '/projects' },
    secondaryCta: { label: 'Contact Me', href: '/contact' },
  };

  const renderHero = (props: HeroProps = defaultProps) =>
    render(
      <MemoryRouter>
        <Hero {...props} />
      </MemoryRouter>
    );

  it('renders name, title, and tagline', () => {
    renderHero();
    expect(screen.getByText('Ismael Marot')).toBeInTheDocument();
    expect(screen.getByText('Web Developer')).toBeInTheDocument();
    expect(screen.getByText('Building beautiful, functional web experiences.')).toBeInTheDocument();
  });

  it('renders primary CTA button', () => {
    renderHero();
    expect(screen.getByRole('link', { name: 'View Projects' })).toBeInTheDocument();
  });

  it('renders secondary CTA button', () => {
    renderHero();
    expect(screen.getByRole('link', { name: 'Contact Me' })).toBeInTheDocument();
  });

  it('renders without secondary CTA when not provided', () => {
    renderHero({ ...defaultProps, secondaryCta: undefined });
    expect(screen.queryByRole('link', { name: 'Contact Me' })).not.toBeInTheDocument();
  });

  it('applies hero section composition', () => {
    renderHero();
    const section = screen.getByRole('region', { name: /hero/i });
    expect(getCssForElement(section)).toContain('min-height');
  });
});

// Added by Amendment 1. The name and the title moved onto a black band that spans the viewport,
// and the structure changed with them: the band is a sibling of the container rather than a child,
// which is the only way it reaches the full width without 100vw.
describe('Hero identity band', () => {
  const defaultProps: HeroProps = {
    name: 'Ismael Marot',
    title: 'Web Developer',
    tagline: 'Building beautiful, functional web experiences.',
    cta: { label: 'View Projects', href: '/projects' },
    secondaryCta: { label: 'Contact Me', href: '/contact' },
  };

  const renderHero = (props: HeroProps = defaultProps) =>
    render(
      <MemoryRouter>
        <Hero {...props} />
      </MemoryRouter>
    );

  const cssOf = (element: Element) => getCssForElement(element);

  it('paints the band pure black and full width, without 100vw', () => {
    renderHero();
    const band = screen.getByTestId('hero-band');
    const css = cssOf(band);
    // jsdom rewrites the hex to its rgb() form, so the assertion reads the normalised value.
    expect(css).toContain('background: rgb(0, 0, 0)');
    expect(css).toContain('width: 100%');
    // 100vw includes the scrollbar, which would add horizontal scroll on classic-scrollbar platforms.
    expect(css).not.toContain('100vw');
  });

  // Scoped with `within` rather than `closest`, which is the lint rule's objection and also the
  // stronger assertion: it states the whole containment instead of one hop upwards.
  it('holds the name and the title inside the band', () => {
    renderHero();
    const band = screen.getByTestId('hero-band');
    expect(within(band).getByRole('heading', { level: 1 })).toHaveTextContent('Ismael Marot');
    expect(within(band).getByText('Web Developer')).toBeInTheDocument();
  });

  it('keeps the tagline and the buttons off the band, on white', () => {
    renderHero();
    const band = screen.getByTestId('hero-band');
    // Not in the band, but still on the page: this is the whole point of the amendment.
    expect(within(band).queryByText(defaultProps.tagline)).toBeNull();
    expect(screen.getByText(defaultProps.tagline)).toBeInTheDocument();
    expect(within(band).queryByRole('link', { name: 'View Projects' })).toBeNull();
    expect(screen.getByRole('link', { name: 'View Projects' })).toBeInTheDocument();
  });

  it('writes the name and the title in white', () => {
    renderHero();
    expect(cssOf(screen.getByRole('heading', { level: 1 }))).toContain(
      'color: var(--color-white)'
    );
    expect(cssOf(screen.getByText('Web Developer'))).toContain('color: var(--color-white)');
  });

  // The tagline is the same styled component as the title, so the two states have to be told apart
  // by variant. Getting this wrong would leave dark text on the black band.
  it('keeps the tagline dark even though it shares the title component', () => {
    renderHero();
    expect(cssOf(screen.getByText(defaultProps.tagline))).toContain(
      'color: var(--color-text-secondary)'
    );
    expect(cssOf(screen.getByText(defaultProps.tagline))).not.toContain(
      'color: var(--color-white)'
    );
  });

  // Rewritten by Amendment 3. The single fluid padding-block this asserted no longer exists: the top
  // is now derived from the header height and the bottom stays on its own scale, because the band
  // has to clear a fixed header above it. The bottom keeps the fluid floor that stopped a fixed 48px
  // pushing the Hero 22px past a 320x640 viewport, where the name wraps to two lines.
  it('derives the top padding from the header height, not from a fixed number', () => {
    renderHero();
    const css = cssOf(screen.getByTestId('hero-band'));
    expect(css).toContain('padding-top: calc(var(--header-height) + var(--space-12))');
    expect(css).toContain('@media (max-width: 767px)');
    expect(css).toContain('padding-top: calc(var(--header-height) + var(--space-8))');
    // Hardcoding 100 would break silently if the header ever changed height.
    expect(css).not.toContain('padding-top: 100px');
  });

  // Amendment 4. The band was sized by its content, which left it at 43% of a 900px viewport and
  // 30% of an 844px phone: a text block with padding rather than the dark region the design implies.
  it('gives the band a proportion of the viewport, not just its content height', () => {
    renderHero();
    const css = cssOf(screen.getByTestId('hero-band'));
    expect(css).toContain('min-height: 55dvh');
    // min-height rather than height, so a short viewport grows to fit instead of clipping.
    expect(css).not.toMatch(/^\s*height:/m);
    expect(css).toContain('justify-content: center');
  });

  // Amendment 5. This test used to assert the opposite of what it asserts now. It was written for
  // the `@media (max-height: 720px)` fallback that Amendment 5 deleted, and that fallback was the
  // cause of the band falling to 38% of the screen on a 375x667 iPhone SE: a phone of entirely
  // ordinary size showing the smallest band on the site. Rewritten rather than deleted, per SC-010
  // of the carousel spec: a test that contradicts the new design is replaced by one that states the
  // new intent, because deleting it would leave the old behaviour unguarded.
  it('keeps the proportion on a short viewport, with no height query left on the band', () => {
    renderHero();
    const css = cssOf(screen.getByTestId('hero-band'));
    // Height is not the variable the band responds to. A viewport-height query here turned a
    // screen-height rule into a content-height rule on three of the four common phone sizes.
    expect(css).not.toContain('@media (max-height');
    expect(css).not.toContain('min-height: 0');
  });

  // Amendment 6. This test asserted 50% when Amendment 5 introduced it and asserts 60% now.
  // Rewritten rather than deleted, per SC-010 of the carousel spec: a test that contradicts the new
  // design is replaced by one that states the new intent, because deleting it would leave 50%
  // unguarded.
  it('gives the band 60% on a phone and keeps 55% from 768px up', () => {
    renderHero();
    const css = cssOf(screen.getByTestId('hero-band'));
    // Two statements rather than one inverted rule, so desktop is untouched by construction.
    expect(css).toContain('@media (max-width: 767px)');
    expect(css).toContain('min-height: 60dvh');
    // The desktop base is unchanged by both amendments, and is asserted here rather than only in
    // the test above so that neither percentage can be changed without the other being noticed.
    expect(css).toContain('min-height: 55dvh');
  });

  it('keeps the mobile bottom padding at 32px, which still leaves slack at 60%', () => {
    renderHero();
    // Amendment 5 took these 8px so that 50% and one screen could both hold at 320x640. At 60%
    // the 40px it replaced would fit too, but that leaves 2px of slack where this leaves 10, and
    // reverting a working value to buy nothing would be change for its own sake.
    expect(getCssForElement(screen.getByTestId('hero-section'))).toContain(
      'padding-bottom: var(--space-8)'
    );
  });

  // Amendment 6, FR-043 and FR-044. The CTA row is what made 60% unreachable at 320px and 360px:
  // the two buttons are 341px together against 288px of width, so they wrapped and cost 68px.
  it('shrinks the CTAs below 360px so they share one row, keeping their height', () => {
    renderHero();
    const css = getCssForElement(screen.getByTestId('cta-primary'));
    expect(css).toContain('@media (max-width: 360px)');
    expect(css).toContain('font-size: 17px');
    expect(css).toContain('padding: var(--space-3) var(--space-4)');
    // FR-004's 44px minimum is about reachability, and a smaller font must not cost height. The
    // 52px is restated inside the media query so that it cannot be dropped along with the padding.
    expect(css).toContain('height: 52px');
  });

  it('keeps the bottom padding on the scale, matching the summary sections', () => {
    renderHero();
    expect(cssOf(screen.getByTestId('hero-band'))).toContain(
      'padding-bottom: clamp(var(--space-10), 6.4vw, var(--space-16))'
    );
  });

  // Amendment 2 put the centring margin on StyledHeroBody, the section's direct flex child,
  // because auto margins distribute free space on a flex item and on a descendant they did nothing.
  //
  // Amendment 7 removes it below 768px. This test was rewritten twice for that, and the second
  // rewrite is the interesting one: it had been asserting the margin on StyledHero, a plain block
  // wrapper inside StyledHeroBody, where it does nothing because the parent is already being
  // centred. That version passed and shipped, and the gap in production stayed at 70px with a
  // computed margin-top of 46px. A green test asserting the wrong element is worse than no test, so
  // the assertion is now on StyledHeroBody, which is where the space is actually distributed, and
  // the wrapper is asserted to carry no margin at all.
  it('centres the block on desktop and flushes it on mobile, on the body not a wrapper', () => {
    renderHero();
    const body = screen.getByTestId('hero-body');
    const bloque = screen.getByTestId('hero-block');

    expect(getCssForElement(body)).toContain('margin-block: auto');
    expect(getCssForElement(body)).toContain('@media (max-width: 767px)');
    expect(getCssForElement(body)).toContain('margin-block: 0');

    // The wrapper must not carry a competing margin. This is the assertion whose absence let the
    // first version of Amendment 7 pass while changing nothing at all.
    expect(getCssForElement(bloque)).not.toContain('margin-block');

    // The band still carries none, so nothing above it can be pulled around.
    expect(getCssForElement(screen.getByTestId('hero-band'))).not.toContain('margin-block: auto');
  });

  it('leaves a gap under the band so the tagline does not touch the black', () => {
    renderHero();
    expect(cssOf(screen.getByTestId('hero-band'))).toContain(
      'margin-bottom: clamp(var(--space-6), 3.5vw, var(--space-10))'
    );
  });
});

// specs/030, FR-006. The four voices of the Hero appear in order on page load: name, title, tagline and
// buttons. The animation itself cannot be read from jsdom, so what is asserted is the declaration that
// produces it — the keyframe, the delay and the fill mode. The fill mode is the part that keeps a voice
// hidden until its turn, and reduced motion is asserted because without it the voices would stay at
// opacity 0 for a visitor who asked for no movement.
describe('Hero entrance order', () => {
  const defaultProps: HeroProps = {
    name: 'Ismael Marot',
    title: 'Web Developer',
    tagline: 'Building beautiful, functional web experiences.',
    cta: { label: 'View Projects', href: '/projects' },
    secondaryCta: { label: 'Contact Me', href: '/contact' },
  };

  const renderHero = (props: HeroProps = defaultProps) =>
    render(
      <MemoryRouter>
        <Hero {...props} />
      </MemoryRouter>
    );

  const cssOf = (element: Element) => getCssForElement(element);

  const voiceCss = () => ({
    name: cssOf(screen.getByRole('heading', { level: 1 })),
    title: cssOf(screen.getByText('Web Developer')),
    tagline: cssOf(screen.getByText(defaultProps.tagline)),
    buttons: cssOf(screen.getByTestId('hero-cta-group')),
  });

  it('reveals the name, title, tagline and buttons in that order', () => {
    renderHero();
    const v = voiceCss();

    expect(v.name).toContain('animation: fadeIn');
    expect(v.name).toContain('animation-delay: 0ms');

    expect(v.title).toContain('animation: fadeIn');
    expect(v.title).toContain('animation-delay: 120ms');

    expect(v.tagline).toContain('animation: fadeInUp');
    expect(v.tagline).toContain('animation-delay: 240ms');

    expect(v.buttons).toContain('animation: scaleIn');
    expect(v.buttons).toContain('animation-delay: 360ms');
  });

  it('holds every voice hidden until its delay elapses, so none flashes in early', () => {
    renderHero();
    const v = voiceCss();

    expect(v.name).toContain('both');
    expect(v.title).toContain('both');
    expect(v.tagline).toContain('both');
    expect(v.buttons).toContain('both');
  });

  it('turns the reveal off under reduced motion instead of leaving the voices hidden', () => {
    renderHero();
    const v = voiceCss();

    for (const css of [v.name, v.title, v.tagline, v.buttons]) {
      expect(css).toContain('@media (prefers-reduced-motion: reduce)');
      expect(css).toContain('animation: none');
    }
  });
});