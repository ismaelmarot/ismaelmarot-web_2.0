import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  StyledSectionSummary,
  StyledSectionSummaryContent,
  StyledSectionSummaryTitle,
  StyledSectionSummaryDescription,
  StyledSectionSummaryCta,
  StyledSectionSummaryFeatured,
} from './SectionSummary.styles';
import { useIntersectionObserver } from '@/hooks/useIntersectionObserver';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export interface SectionSummaryProps {
  id: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  featuredItems?: React.ReactNode;
  background?: 'default' | 'muted';
  animation?: 'fade-up' | 'fade' | 'scale' | 'slide-left' | 'slide-right' | 'fade-down' | 'slide-up';
}

const ANIMATION_CLASS: Record<NonNullable<SectionSummaryProps['animation']>, string> = {
  'fade-up': 'animate-fade-in-up',
  'fade': 'animate-fade-in',
  'scale': 'animate-scale-in',
  'slide-left': 'animate-slide-in-left',
  'slide-right': 'animate-slide-in-right',
  'fade-down': 'animate-fade-down',
  'slide-up': 'animate-slide-up',
};

export const SectionSummary = ({
  id,
  title,
  description,
  ctaLabel,
  ctaHref,
  featuredItems,
  background = 'default',
  animation = 'fade-up',
}: SectionSummaryProps) => {
  const prefersReducedMotion = useReducedMotion();
  const { ref, isIntersecting } = useIntersectionObserver<HTMLElement>({
    threshold: 0.2,
    triggerOnce: true,
  });
  const [hasAnimated, setHasAnimated] = useState(false);

  useEffect(() => {
    if (isIntersecting && !hasAnimated && !prefersReducedMotion) {
      const timeoutId = setTimeout(() => {
        setHasAnimated(true);
      }, 400);
      return () => clearTimeout(timeoutId);
    }
  }, [isIntersecting, hasAnimated, prefersReducedMotion]);

  const animationClass =
    !prefersReducedMotion && hasAnimated ? ANIMATION_CLASS[animation] : undefined;

  return (
    <StyledSectionSummary
      ref={ref}
      id={id}
      $background={background}
      aria-label={title}
    >
      <StyledSectionSummaryContent className={animationClass}>
        <StyledSectionSummaryTitle as="h2">{title}</StyledSectionSummaryTitle>
        <StyledSectionSummaryDescription as="p">{description}</StyledSectionSummaryDescription>
        <StyledSectionSummaryCta as={Link} to={ctaHref}>
          {ctaLabel}
        </StyledSectionSummaryCta>
        {featuredItems && (
          <StyledSectionSummaryFeatured>
            {featuredItems}
          </StyledSectionSummaryFeatured>
        )}
      </StyledSectionSummaryContent>
    </StyledSectionSummary>
  );
};
