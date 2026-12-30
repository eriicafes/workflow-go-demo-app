import { cn } from "@/lib/utils";

const drawings = {
  gopher: (
    <>
      <circle cx="35" cy="34" r="10" fill="#4fb8d6" />
      <circle cx="85" cy="34" r="10" fill="#4fb8d6" />
      <rect x="28" y="24" width="64" height="84" rx="32" fill="#6fd0ea" />
      <ellipse cx="25" cy="72" rx="7" ry="11" fill="#e9c9a0" />
      <ellipse cx="95" cy="72" rx="7" ry="11" fill="#e9c9a0" />
      <circle cx="47" cy="48" r="13" fill="#fff" />
      <circle cx="73" cy="48" r="13" fill="#fff" />
      <circle cx="50" cy="49" r="5" fill="#0c2a33" />
      <circle cx="70" cy="49" r="5" fill="#0c2a33" />
      <rect x="55" y="66" width="10" height="11" rx="2" fill="#fff" />
      <ellipse cx="60" cy="65" rx="11" ry="6" fill="#e9c9a0" />
      <ellipse cx="60" cy="61" rx="5" ry="3.5" fill="#0c2a33" />
    </>
  ),
  mug: (
    <>
      <path d="M82 50h8a14 14 0 0 1 0 32h-8" fill="none" stroke="#0c2a33" strokeWidth="8" />
      <path d="M26 36h58v54a12 12 0 0 1-12 12H38a12 12 0 0 1-12-12z" fill="#fff" />
      <rect x="22" y="31" width="66" height="9" rx="4.5" fill="#0c2a33" />
      <path d="M43 78l12-20 12 20z" fill="#e8553d" />
    </>
  ),
  tote: (
    <>
      <path d="M42 50V34a18 18 0 0 1 36 0v16" fill="none" stroke="#0c2a33" strokeWidth="6" />
      <path d="M26 46h68l6 60H20z" fill="#fff8e6" />
      <path d="M40 78h34m-12-12 12 12-12 12" fill="none" stroke="#0c2a33" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  stickers: (
    <>
      <rect x="24" y="18" width="72" height="88" rx="6" fill="#fff" />
      <circle cx="44" cy="38" r="11" fill="#e8553d" />
      <rect x="65" y="27" width="22" height="22" rx="5" fill="#6fd0ea" />
      <path d="M44 53l12 20H32z" fill="#ffc233" />
      <circle cx="76" cy="63" r="11" fill="#0c2a33" />
      <rect x="33" y="81" width="22" height="16" rx="8" fill="#6fd0ea" />
      <path d="M76 78l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z" fill="#e8553d" />
    </>
  ),
  parcel: (
    <>
      <rect x="22" y="34" width="76" height="66" rx="4" fill="#d9a766" />
      <rect x="52" y="34" width="16" height="66" fill="#ffc233" />
    </>
  ),
};

const backgrounds = {
  gopher: "bg-[#ffd97a]",
  mug: "bg-[#7fc4d6]",
  tote: "bg-[#f0937f]",
  stickers: "bg-[#a9d9b8]",
  parcel: "bg-[#b9d3da]",
};

export function Art({ name, className }: { name: keyof typeof drawings; className?: string }) {
  return (
    <div className={cn("grid aspect-square place-items-center rounded-lg", backgrounds[name], className)}>
      <svg viewBox="0 0 120 120" aria-hidden="true" className="h-[70%]">
        {drawings[name]}
      </svg>
    </div>
  );
}
