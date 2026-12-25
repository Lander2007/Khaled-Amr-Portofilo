export default function BrandLogo({
  className = "w-8 h-8",
  showHover = true,
}: {
  className?: string;
  showHover?: boolean;
}) {
  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 ${
        showHover ? "group-hover:scale-105 transition-transform duration-300" : ""
      }`}
      aria-hidden="true"
    >
      <svg
        className={className}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Layer 1: Hard Offset Dark Espresso Shadow */}
        <g transform="translate(4, 3.5)" fill="#180B07">
          {/* Left vertical stem shadow */}
          <path d="M12 12 H45 V52 L75 12 H108 L68 58 L110 108 H76 L45 68 V108 H12 Z" />
        </g>

        {/* Layer 2: Primary Burnt Terracotta Facets */}
        <g fill="#B83B0C">
          {/* Left outer vertical wing */}
          <path d="M12 12 H24 V108 H12 Z" />
          {/* Right inner vertical upper wing (bends into upper diagonal) */}
          <path d="M31 12 H44 V49 L76 12 H91 L50 58 H31 Z" />
          {/* Right inner vertical lower wing (bends into lower diagonal) */}
          <path d="M31 62 H50 L91 108 H75 L44 71 V108 H31 Z" />
          {/* Outer upper arm wing */}
          <path d="M97 12 H110 L67 58 L60 51 Z" />
          {/* Outer lower arm wing */}
          <path d="M60 69 L67 62 L110 108 H97 Z" />
        </g>

        {/* Layer 3: Crisp Cream Separation Hairlines (Creates the Carved Channel) */}
        <g stroke="#F3F2E9" strokeWidth="1.6" strokeLinejoin="miter">
          <line x1="25" y1="12" x2="25" y2="108" />
          <line x1="30" y1="12" x2="30" y2="108" />
          <path d="M27.5 60 H54 L94 12" fill="none" />
          <path d="M54 60 L94 108" fill="none" />
        </g>

        {/* Layer 4: Vibrant Vermilion-Orange Recessed Inline Channel */}
        <g fill="#FF4512">
          {/* Vertical center spine */}
          <rect x="25.5" y="12" width="4" height="96" />
          {/* Horizontal bridge */}
          <path d="M28 57.5 H56 L58 60 L56 62.5 H28 Z" />
          {/* Upper diagonal inline channel */}
          <path d="M53.5 58 L92 12 H96.5 L57.5 60 Z" />
          {/* Lower diagonal inline channel */}
          <path d="M57.5 60 L96.5 108 H92 L53.5 62 Z" />
        </g>

        {/* Razor inner highlight right edge of vermilion spine for crisp print feel */}
        <path
          d="M29.6 12 V56.8 L56.8 56.8 L96.2 12"
          stroke="#F3F2E9"
          strokeWidth="0.9"
          fill="none"
        />
        <path
          d="M29.6 108 V63.2 L56.8 63.2 L96.2 108"
          stroke="#F3F2E9"
          strokeWidth="0.9"
          fill="none"
        />
      </svg>
    </div>
  );
}
