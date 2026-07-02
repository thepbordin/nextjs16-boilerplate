export function BackgroundGradient() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 bg-[var(--page-chrome)]"
    >
      <div className="absolute inset-0 bg-[image:var(--page-gradient-left-primary),var(--page-gradient-right-top),var(--page-gradient-right-bottom)]" />
    </div>
  );
}
