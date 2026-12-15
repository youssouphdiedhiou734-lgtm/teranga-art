export function AnnouncementBar({ text }: { text: string }) {
  if (!text) return null;
  return (
    <div className="bg-primary px-4 py-2 text-center text-[0.75rem] tracking-wide text-primary-ink">
      <p className="mx-auto max-w-5xl truncate">{text}</p>
    </div>
  );
}
