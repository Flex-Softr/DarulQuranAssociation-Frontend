type Props = {
  image: string;
  /** Pictures shown as circles beside the title on wide screens */
  gallery: string[];
  children: React.ReactNode;
};

// Position and size of the small circles around the large one
const SMALL_CIRCLES = [
  'start-[4%] top-[2%] h-28 w-28 xl:h-36 xl:w-36',
  '-start-[8%] top-[34%] h-36 w-36 xl:h-48 xl:w-48',
  'start-[2%] bottom-[2%] h-24 w-24 xl:h-32 xl:w-32',
];

const circle = 'absolute overflow-hidden rounded-full border-4 border-white shadow-2xl';

export default function ProgramHero({ image, gallery, children }: Props) {
  const [main, ...others] = gallery;
  return (
    <header className="relative overflow-hidden bg-emerald-950">
      <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: image ? `url('${image}')` : undefined }}>
        <div className="absolute inset-0 bg-black/75" />
      </div>
      <div className="relative z-10 mx-auto grid max-w-[1300px] items-center gap-8 px-4 py-12 sm:px-6 md:py-20 lg:grid-cols-2 lg:gap-16 lg:px-8">
        <div className="space-y-6">{children}</div>
        {main ? (
          <div className="relative ms-auto hidden aspect-square w-full max-w-[460px] lg:block" aria-hidden>
            <div className="absolute -inset-4 rounded-full border-4 border-dashed border-white/50" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={main} alt="" className={`${circle} inset-0 h-full w-full object-cover`} />
            {others.slice(0, SMALL_CIRCLES.length).map((src, index) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={src} src={src} alt="" className={`${circle} object-cover ${SMALL_CIRCLES[index]}`} />
            ))}
          </div>
        ) : null}
      </div>
    </header>
  );
}
