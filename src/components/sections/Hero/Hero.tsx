import { useEffect, useRef } from 'react';
import {
  StyledHeroSection,
  StyledHeroBody,
  StyledHeroBand,
  StyledHeroIdentity,
  StyledHero,
  StyledHeroContent,
  StyledHeroHeadline,
  StyledHeroTagline,
  StyledHeroCtaGroup,
  StyledHeroCta,
} from './Hero.styles';
import { useHero } from './useHero';
import { Container } from '@/components/common/Container';
import { Link } from 'react-router-dom';

export interface HeroSectionLink {
  label: string;
  summary: string;
  href: string;
}

export interface HeroProps {
  name: string;
  title: string;
  tagline: string;
  cta?: {
    label: string;
    href: string;
  };
  secondaryCta?: {
    label: string;
    href: string;
  };
  sections?: HeroSectionLink[];
}

export const Hero = ({
  name,
  title,
  tagline,
  cta,
  secondaryCta,
}: HeroProps) => {
  const { ctaRef, secondaryCtaRef } = useHero();
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const titleRef = useRef<HTMLParagraphElement>(null);
  const taglineRef = useRef<HTMLParagraphElement>(null);
  const ctaGroupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sequence = [
      { el: headlineRef.current, cls: 'animate-fade-in', delay: 0 },
      { el: titleRef.current, cls: 'animate-fade-in', delay: 300 },
      { el: taglineRef.current, cls: 'animate-fade-in-up', delay: 600 },
      { el: ctaGroupRef.current, cls: 'animate-scale-in', delay: 900 },
    ];
    sequence.forEach(({ el, cls, delay }) => {
      if (el) {
        el.style.animationDelay = `${delay}ms`;
        el.classList.add(cls);
      }
    });
  }, []);

  return (
    <StyledHeroSection
      id="hero"
      data-testid="hero-section"
      ariaLabel="Hero"
      size="xl"
      background="default"
      fullViewport={true}
      composition="hero"
      verticalAlign="top"
    >
      {/* The band is a sibling of the container, not a child, so that it can span the full
          viewport width. Nesting a Container inside it keeps the gutters identical to the rest
          of the page instead of repeating the numbers here and letting them drift. */}
      {/* data-header-contrast is how the fixed header finds this band by itself: the header is
          mounted in the layout, above the page, so it cannot be told about this from a prop. */}
      <StyledHeroBand data-testid="hero-band" data-header-contrast="dark">
        <Container size="xl" padding="lg">
          <StyledHeroIdentity>
            <StyledHeroHeadline ref={headlineRef} as="h1">
              <span>{name}</span>
            </StyledHeroHeadline>
            <StyledHeroTagline ref={titleRef} as="p" $variant="title">{title}</StyledHeroTagline>
          </StyledHeroIdentity>
        </Container>
      </StyledHeroBand>

      <StyledHeroBody size="xl" padding="lg" data-testid="hero-body">
        <StyledHero data-testid="hero-block">
          <StyledHeroContent>
            <StyledHeroTagline ref={taglineRef} as="p" $variant="description">{tagline}</StyledHeroTagline>

            {(cta || secondaryCta) && (
              <StyledHeroCtaGroup ref={ctaGroupRef}>
                {cta && (
                  <StyledHeroCta
                    as={Link}
                    to={cta.href}
                    $variant="primary"
                    ref={ctaRef}
                    data-testid="cta-primary"
                  >
                    {cta.label}
                  </StyledHeroCta>
                )}
                {secondaryCta && (
                  <StyledHeroCta as={Link} to={secondaryCta.href} $variant="ghost" ref={secondaryCtaRef}>
                    {secondaryCta.label}
                  </StyledHeroCta>
                )}
              </StyledHeroCtaGroup>
            )}
          </StyledHeroContent>
        </StyledHero>
      </StyledHeroBody>
    </StyledHeroSection>
  );
};