import { ImageIcon } from 'lucide-react';

/** 블로그 썸네일. 이미지가 없으면 기본 그림을 보여줍니다. (가로:세로 = 16:9) */
export function PostThumbnail({ src, alt, className = '' }: { src?: string; alt: string; className?: string }) {
  return (
    <div className={`relative aspect-video overflow-hidden bg-gray-100 ${className}`}>
      {src ? (
        <img src={src} alt={alt} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-emerald-50 to-blue-50">
          <ImageIcon className="w-10 h-10 text-emerald-200" aria-hidden />
        </div>
      )}
    </div>
  );
}
