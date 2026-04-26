export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-semibold tracking-tight">About us</h1>
      <p className="mt-6 text-lg text-[var(--muted-foreground)]">
        <strong className="font-semibold text-[var(--foreground)]">People’s Coalition of Canada</strong> is a public-interest coalition that brings together organizers, researchers, and communities to advance practical solutions on housing, climate resilience, democratic reform, labour protections, affordability, and strong public services.
      </p>
      <div className="article-body mt-8">
        <p>Our approach is evidence-informed and people-centered. We publish accessible research, support local campaigns, and help communities translate concerns into action.</p>
        <p>We are non-partisan. We work with anyone committed to fairness, accountability, and long-term public wellbeing.</p>
      </div>
    </div>
  );
}
