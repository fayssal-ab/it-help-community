/** Confirmation brève en bas de l'écran. La zone existe toujours, pour être lue par les lecteurs d'écran. */
export default function Annonce({ message }: { message: string | null }) {
  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-50 flex justify-center px-4 empty:hidden md:bottom-8">
      {message && <span className="rounded-lg bg-ink px-4 py-2.5 text-sm font-medium text-fond shadow-menu motion-safe:transition motion-safe:duration-150 motion-safe:starting:translate-y-2 motion-safe:starting:opacity-0">{message}</span>}
    </div>
  )
}
