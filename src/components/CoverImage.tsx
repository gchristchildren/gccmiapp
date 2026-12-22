/**
 * An event's cover picture, always shown whole (never cropped), whatever its shape.
 * Any spare space around a tall or wide photo is filled with a soft blurred copy of the same photo.
 */
export function CoverImage({ src, blurSrc, alt, className = "", fit = "fill" }: { src: string; blurSrc?: string | null; alt: string; className?: string; fit?: "fill" | "natural" }) {
  return (
    <div className={`relative overflow-hidden bg-brand-soft ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={blurSrc || src} alt="" aria-hidden className="absolute inset-0 size-full scale-110 object-cover opacity-70 blur-2xl" />
      {fit === "fill" ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} loading="lazy" className="absolute inset-0 size-full object-contain" />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} className="relative mx-auto max-h-[75vh] w-auto max-w-full object-contain" />
      )}
    </div>
  );
}
