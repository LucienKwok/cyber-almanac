export default function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`bg-warm rounded-2xl p-5 shadow-sm ${className}`}>
      {children}
    </div>
  );
}
