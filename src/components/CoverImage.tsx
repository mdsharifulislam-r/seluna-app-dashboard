import { Image } from 'antd';
import { PictureOutlined } from '@ant-design/icons';
import { fileUrl } from '@/utils/format';

interface Props {
  src?: string | null;
  alt: string;
  width?: number | string;
  height?: number | string;
  preview?: boolean;
  className?: string;
  rounded?: number;
}

export function CoverImage({ src, alt, width = 64, height = 48, preview = true, className = '', rounded = 10 }: Props) {
  const url = fileUrl(src);
  if (!url) {
    return (
      <div
        className={`flex items-center justify-center bg-surface-3 text-subtle ${className}`}
        style={{ width, height, borderRadius: rounded }}
        aria-label={`${alt} (no image)`}
      >
        <PictureOutlined />
      </div>
    );
  }
  return (
    <Image
      src={url}
      alt={alt}
      width={width}
      height={height}
      preview={preview ? { mask: false } : false}
      className={className}
      style={{ objectFit: 'cover', borderRadius: rounded }}
      rootClassName="block"
      fallback="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='64' height='48'><rect width='100%' height='100%' fill='%232A2019'/></svg>"
      onClick={(e) => e.stopPropagation()}
    />
  );
}
