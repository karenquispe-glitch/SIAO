import React from 'react';

export interface EsamLogoProps {
  variant?: 'full' | 'horizontal' | 'compact' | 'icon';
  mode?: 'on-dark' | 'on-light';
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'compact' | 'medium' | 'large' | 'print';
  style?: React.CSSProperties;
}

export const EsamLogo: React.FC<EsamLogoProps> = ({
  mode = 'on-dark',
  className = '',
  size = 'md',
  style,
}) => {
  // Size mapping with accurate institutional proportions
  const heightClasses: Record<string, string> = {
    sm: 'h-8 max-h-8',
    compact: 'h-8 max-h-8',
    md: 'h-11 max-h-11',
    medium: 'h-11 max-h-11',
    lg: 'h-16 max-h-16',
    xl: 'h-28 max-h-28',
    large: 'h-28 max-h-28',
    print: 'h-20 max-h-20',
  };

  const selectedHeight = heightClasses[size] || heightClasses.md;

  // Choose appropriate contrast version based on background mode
  const logoPath = mode === 'on-light' 
    ? '/images/branding/esam-logo-light.svg' 
    : '/images/branding/esam-logo-dark.svg';

  return (
    <div className={`inline-flex items-center justify-center shrink-0 ${className}`} style={style}>
      <img
        src={logoPath}
        alt="Logo ESAM Santa Cruz"
        className={`${selectedHeight} w-auto object-contain select-none transition-all duration-200`}
        loading="eager"
      />
    </div>
  );
};

export default EsamLogo;
