export function Room({
  id,
  room,
  children,
  className = ""
}: {
  id: string;
  room: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section id={id} data-room={room} className={`relative scroll-mt-16 ${className}`}>
      <div className="mx-auto w-full max-w-shell px-5 py-20 sm:px-[4vw] sm:py-28">{children}</div>
    </section>
  );
}
