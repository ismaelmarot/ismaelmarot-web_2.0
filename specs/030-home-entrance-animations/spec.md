# Feature Specification: Apple-inspired Entrance & Scroll Animations

**Feature Branch**: `030-home-entrance-animations`

**Created**: 2026-10-18

**Status**: Implemented

**Input**: User description: "en toda la seccion de Home, quiero que al cargarse la pagina y al ir hacieno scroll por primera vez, se vayan presentando los elementos con movimientos dinamicos y variados. estilo apple en mente."

## The gap this specification fills

The Home page had no entrance animations — Hero was static, SectionSummary blocks appeared without animation. The maintainer asked for Apple-style entrance animations that sequence elements naturally, vary the animation types, and respond to both page load and first scroll.

## What this specification is not

- It does not add animation dependencies (framer-motion, gsap)
- It does not restructure components
- It does not change layout or spacing
- It does not touch ContactBand spacing (specs/029)

## User Scenarios & Testing

### User Story 1 - See elements animate on page load (Priority: P1)

A visitor lands on Home and sees sections animate in sequence with varied types.

**Independent Test**: Verify each visible section has an entrance animation that starts within 200-400ms of page load, uses at least 2 different animation types, respects reduced motion preference, and sequences across sections.

**Acceptance Scenarios**:

1. **Given** Home page loads, **When** viewport is 1440, **Then** Hero headline fades in (0ms delay), title fades in (120ms delay), tagline fades up (240ms delay), CTA scales in (360ms delay)
2. **Given** page loads, **When** Proyectos section is in viewport, **Then** its content fades in up with 0ms delay
3. **Given** page loads, **When** Tecnologías section enters viewport, **Then** its content slides in from left
4. **Given** page loads, **When** Sobre mí section enters viewport, **Then** its content scales in
5. **Given** user has prefers-reduced-motion, **When** page loads, **Then** all animations disable and elements have opacity: 1

### User Story 2 - Elements animate on first scroll (Priority: P1)

A visitor scrolls down for the first time and sections animate as they enter viewport.

**Independent Test**: Verify scroll-triggered animations use IntersectionObserver with triggerOnce: true, threshold: 0.2, and do not re-trigger on subsequent scrolls.

**Acceptance Scenarios**:

1. **Given** user scrolls down on loaded Home, **When** a SectionSummary enters viewport, **Then** its content animates once with the assigned animation type
2. **Given** user scrolls back up and down again, **When** the same section re-enters viewport, **Then** it does NOT re-animate (triggerOnce)
3. **Given** user has prefers-reduced-motion, **When** scrolling, **Then** no animations fire

### User Story 3 - Coherent Apple-style timing (Priority: P2)

Animations feel polished with purposeful timing and easing.

**Acceptance Scenarios**:

1. **Given** timing constants, **When** animations run, **Then** durations use var(--duration-normal) or var(--duration-fast)
2. **Given** easing tokens, **When** animations run, **Then** use var(--ease-out)

## Requirements

### Functional Requirements

- **FR-001**: Home page sections MUST animate on page load with varied types using existing CSS keyframes (fadeIn, fadeInUp, scaleIn, slideInLeft, slideInRight) from globals.css
- **FR-002**: Sections MUST animate on first scroll entry via useIntersectionObserver with threshold: 0.2, triggerOnce: true
- **FR-003**: Animations MUST respect prefers-reduced-motion — disable all keyframe animations via existing media query in globals.css and useReducedMotion hook
- **FR-004**: No animation should cause horizontal overflow or visual regressions
- **FR-005**: Each SectionSummary MUST support an animation prop to vary its entrance type
- **FR-006**: Hero MUST animate on mount with sequenced delays: headline (0ms), title (120ms), tagline (240ms), CTA (360ms)

### Key Entities

- **Hero**: name, title, description tagline, CTA group — animates on load with sequenced delays
- **SectionSummary**: reusable band — accepts `animation` prop to vary entrance type
- **IntersectionObserver**: threshold: 0.2, triggerOnce: true — drives scroll-triggered animations
- **useReducedMotion**: hook — gates all animation logic

## Success Criteria

### Measurable Outcomes

- **SC-001**: At page load, each major section animates with at least 2 different animation types across the page
- **SC-002**: On first scroll, sections animate as they enter viewport, one time only
- **SC-003**: With prefers-reduced-motion enabled, zero CSS animations fire; elements remain visible
- **SC-004**: Lint, type checking, unit tests, and build pass
- **SC-005**: Accessibility audit reports zero violations

## Assumptions

- CSS animation approach: existing keyframes in globals.css + styled-components, no new dependencies
- Sequencing logic: useEffect on mount for Hero, IntersectionObserver for sections
- Apple-style: subtle, purposeful, refined timing. Durations 400ms max, easing out, staggers 40-60ms
- Token usage: var(--duration-normal), var(--duration-fast), var(--ease-out), var(--ease-spring)
