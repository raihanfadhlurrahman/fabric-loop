interface EcoImpactBadgeProps {
  valueText: string;
  subText?: string;
  size?: "md" | "lg";
  className?: string;
}

export function EcoImpactBadge({
  valueText,
  subText = "waste saved!",
  size = "md",
  className = "",
}: EcoImpactBadgeProps) {
  const dimensions =
    size === "lg" ? "w-20 h-20 text-[10px]" : "w-[70px] h-[70px] text-[9px]";

  return (
    <div
      className={`rounded-full bg-[var(--color-mint)] border-[1.5px] border-[var(--color-ink)] flex flex-col items-center justify-center text-center leading-tight px-1.5 select-none shadow-sm ${dimensions} ${className}`}
    >
      <span className="font-semibold text-[var(--color-ink)] opacity-85">
        Eco-Impact
      </span>
      <span
        className={`font-bold text-[var(--color-ink)] ${
          size === "lg" ? "text-[13px]" : "text-[12px]"
        }`}
      >
        {valueText}
      </span>
      <span className="font-medium text-[var(--color-ink)] opacity-85">
        {subText}
      </span>
    </div>
  );
}
