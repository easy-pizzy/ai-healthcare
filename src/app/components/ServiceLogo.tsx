import logo from '../../assets/smart-logo.png';

export function ServiceLogo({ className = 'size-14' }: { className?: string }) {
  return (
    <span className={`inline-flex shrink-0 overflow-hidden rounded-lg bg-white ${className}`}>
      {/* 원본 PNG의 투명 여백을 줄여 작은 화면에서도 글자가 보이도록 합니다. */}
      <img src={logo} alt="" className="size-full scale-[1.2] object-contain" />
    </span>
  );
}
