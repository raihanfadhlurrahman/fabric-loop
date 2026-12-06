export function PatchworkArtStrip() {
  return (
    <section
      aria-label="Ilustrasi kolase kain perca"
      className="grid grid-cols-2 gap-2.5 shrink-0"
    >
      {/* Panel 1: Patterned Organic Textile Cut-Outs */}
      <div className="h-[92px] md:h-[112px] rounded-[18px] overflow-hidden border border-[var(--color-ink)]/15 bg-[#FEF3C7]">
        <svg
          viewBox="0 0 220 110"
          className="w-full h-full"
          preserveAspectRatio="xMidYMid slice"
          role="img"
          aria-label="Kolase perca bermotif"
        >
          <defs>
            <pattern
              id="indigo-dots"
              width="10"
              height="10"
              patternUnits="userSpaceOnUse"
            >
              <rect width="10" height="10" fill="#1E3A8A" />
              <circle cx="3" cy="3" r="1.4" fill="#FFFBEB" opacity="0.85" />
              <circle cx="8" cy="8" r="1.4" fill="#FFFBEB" opacity="0.85" />
            </pattern>
            <pattern
              id="terracotta-weave"
              width="12"
              height="12"
              patternUnits="userSpaceOnUse"
            >
              <rect width="12" height="12" fill="#EA580C" />
              <circle cx="6" cy="6" r="2.2" fill="#FED7AA" opacity="0.7" />
            </pattern>
          </defs>
          <rect width="220" height="110" fill="#FDE68A" />
          {/* Cream organic base */}
          <path
            d="M0,18 Q48,4 72,48 T40,110 L0,110 Z"
            fill="#FFFBEB"
          />
          {/* Terracotta patterned swatch */}
          <path
            d="M0,0 L68,0 C74,28 45,56 18,60 L0,52 Z"
            fill="url(#terracotta-weave)"
          />
          {/* Deep green swatch */}
          <path
            d="M28,72 C58,64 95,68 98,110 L24,110 Z"
            fill="#166534"
          />
          {/* Coral organic blob */}
          <path
            d="M84,26 C104,16 124,34 114,58 C104,76 80,68 78,46 Z"
            fill="#FB923C"
          />
          {/* Indigo dotted denim swatch */}
          <path
            d="M138,24 L205,20 C212,56 208,92 200,110 L134,110 Z"
            fill="url(#indigo-dots)"
          />
          {/* Accent circles */}
          <circle cx="176" cy="14" r="16" fill="#FFFBEB" />
          <circle cx="174" cy="12" r="7" fill="#1E3A8A" />
          <circle cx="24" cy="48" r="6" fill="#1E3A8A" />
          <circle cx="16" cy="76" r="6" fill="#1E3A8A" />
        </svg>
      </div>

      {/* Panel 2: Color-Block Patchwork Cut-Outs */}
      <div className="h-[92px] md:h-[112px] rounded-[18px] overflow-hidden border border-[var(--color-ink)]/15 bg-[#FEF3C7]">
        <svg
          viewBox="0 0 220 110"
          className="w-full h-full"
          preserveAspectRatio="xMidYMid slice"
          role="img"
          aria-label="Kolase perca blok warna"
        >
          <defs>
            <pattern
              id="striped-clay"
              width="8"
              height="8"
              patternUnits="userSpaceOnUse"
            >
              <rect width="8" height="8" fill="#FFFBEB" />
              <rect width="3.5" height="8" fill="#C2410C" opacity="0.65" />
            </pattern>
          </defs>
          <rect width="220" height="110" fill="#FDE047" />
          {/* Indigo & Purple swatches */}
          <rect x="26" y="0" width="44" height="58" rx="6" fill="#1D4ED8" />
          <path d="M58,0 L108,0 L96,36 L54,32 Z" fill="#4338CA" />
          {/* Sage green diagonal swatch */}
          <path d="M62,38 L142,48 L136,80 L58,68 Z" fill="#86EFAC" />
          {/* Coral vertical swatch */}
          <rect x="26" y="48" width="38" height="62" rx="6" fill="#FB923C" />
          {/* Deep blue bottom block */}
          <path d="M64,68 L132,74 L126,110 L62,110 Z" fill="#1E40AF" />
          {/* Warm orange & brown right shapes */}
          <path
            d="M140,34 C168,26 190,46 180,70 C168,86 142,78 136,56 Z"
            fill="#EA580C"
          />
          <path
            d="M174,0 L220,0 L220,74 C196,74 172,56 174,0 Z"
            fill="#9A3412"
          />
          {/* Striped swatch bottom right */}
          <path
            d="M134,84 L182,80 L186,110 L132,110 Z"
            fill="url(#striped-clay)"
          />
          {/* Deep navy bottom right */}
          <path
            d="M188,62 C204,54 220,64 220,110 L184,110 Z"
            fill="#1E3A8A"
          />
        </svg>
      </div>
    </section>
  );
}
