import { useState, useEffect, useRef } from "react";

export function useImageLazyLoad(src: string, placeholder?: string) {
  const [imageSrc, setImageSrc] = useState(placeholder || "");
  const [isLoaded, setIsLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    let observer: IntersectionObserver;
    
    if (imgRef.current) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const img = new Image();
              img.src = src;
              img.onload = () => {
                setImageSrc(src);
                setIsLoaded(true);
              };
              observer.disconnect();
            }
          });
        },
        {
          rootMargin: "50px",
        }
      );

      observer.observe(imgRef.current);
    }

    return () => {
      if (observer) {
        observer.disconnect();
      }
    };
  }, [src]);

  return { imageSrc, isLoaded, imgRef };
}

export function supportsWebP(): Promise<boolean> {
  return new Promise((resolve) => {
    const webP = new Image();
    webP.onload = webP.onerror = () => {
      resolve(webP.height === 2);
    };
    webP.src = "data:image/webp;base64,UklGRjoAAABXRUJQVlA4IC4AAACyAgCdASoCAAIALmk0mk0iIiIiIgBoSygABc6WWgAA/veff/0PP8bA//LwYAAA";
  });
}

export function getOptimizedImageSrc(src: string, format?: "webp" | "png" | "jpg"): string {
  if (!src) return "";
  
  if (format === "webp") {
    return src.replace(/\.(jpg|jpeg|png)$/i, ".webp");
  }
  
  return src;
}

export function generateSrcSet(src: string, sizes: number[] = [320, 640, 1024, 1920]): string {
  return sizes
    .map((size) => `${src}?w=${size} ${size}w`)
    .join(", ");
}

export function generateBlurPlaceholder(width: number = 20, height: number = 20): string {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  
  if (ctx) {
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, "rgba(147, 51, 234, 0.1)");
    gradient.addColorStop(1, "rgba(59, 130, 246, 0.1)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  }
  
  return canvas.toDataURL();
}

interface LazyImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  placeholder?: string;
  blur?: boolean;
}

export function LazyImage({ src, alt, placeholder, blur = true, className, ...props }: LazyImageProps) {
  const blurPlaceholder = blur ? generateBlurPlaceholder() : placeholder;
  const { imageSrc, isLoaded, imgRef } = useImageLazyLoad(src, blurPlaceholder);

  return (
    <img
      ref={imgRef as any}
      src={imageSrc}
      alt={alt}
      className={`${className || ""} ${!isLoaded ? "blur-sm" : "blur-0"} transition-all duration-300`}
      loading="lazy"
      {...props}
    />
  );
}
