import logoImage from "@assets/459ad3fe75ca2c50acfba08054095004 (1)_1761125196374.png";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function Logo({ size = "md", className = "" }: LogoProps) {
  const sizeClasses = {
    sm: "h-6",
    md: "h-8",
    lg: "h-12",
  };

  const textSizeClasses = {
    sm: "text-lg",
    md: "text-xl",
    lg: "text-2xl",
  };

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <img
        src={logoImage}
        alt="SaverFlow"
        className={`${sizeClasses[size]} w-auto brightness-0 invert`}
        data-testid="logo-image"
      />
      <span className={`font-bold text-white ${textSizeClasses[size]}`}>
        SaverFlow
      </span>
    </div>
  );
}
