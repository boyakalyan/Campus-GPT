export default function Logo({ size = 40 }: { size?: number }) {
  return (
    <div className="flex items-center gap-2">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo.png"
        alt="CampusGPT Logo"
        width={size}
        height={size}
        style={{ objectFit: "contain" }}
      />
      <div className="flex flex-col leading-tight">
        <span className="font-bold text-lg text-gray-900">
          Campus<span className="text-violet-600">GPT</span>
        </span>
        <span className="text-[10px] text-gray-500 -mt-0.5">
          Your AI College Assistant
        </span>
      </div>
    </div>
  );
}
