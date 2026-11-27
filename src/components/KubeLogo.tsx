import React from 'react';

interface KubeLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  withAnimation?: boolean;
  onClick?: () => void;
  className?: string;
}

export const playKubeIntroSound = () => {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(110, now);
    osc1.frequency.exponentialRampToValueAtTime(34, now + 1.25);

    gain1.gain.setValueAtTime(0.55, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 1.45);

    osc1.connect(gain1);
    gain1.connect(ctx.destination);

    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sawtooth';
    osc2.frequency.setValueAtTime(220, now + 0.06);
    osc2.frequency.exponentialRampToValueAtTime(440, now + 0.72);

    gain2.gain.setValueAtTime(0.01, now);
    gain2.gain.linearRampToValueAtTime(0.16, now + 0.18);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 1.2);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(750, now);
    filter.frequency.linearRampToValueAtTime(2200, now + 0.35);
    filter.frequency.exponentialRampToValueAtTime(320, now + 1.3);

    osc2.connect(filter);
    filter.connect(gain2);
    gain2.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now + 0.05);

    osc1.stop(now + 1.5);
    osc2.stop(now + 1.5);
  } catch {
    // Audio context may require user interaction
  }
};

export const KubeLogo: React.FC<KubeLogoProps> = ({
  size = 'md',
  onClick,
  className = ''
}) => {
  const sizeConfig = {
    sm: {
      text: 'text-[17px] sm:text-[19px]',
      stroke: '4px #24040c',
      shadow: '0 2px 0 #190208, 0 4px 6px rgba(0,0,0,0.65)',
      curveH: 'h-1 w-full max-w-[92px]'
    },
    md: {
      text: 'text-[21px] sm:text-[25px]',
      stroke: '5px #24040c',
      shadow: '0 3px 0 #190208, 0 5px 8px rgba(0,0,0,0.7)',
      curveH: 'h-1.5 w-full max-w-[116px]'
    },
    lg: {
      text: 'text-3xl sm:text-4xl',
      stroke: '6px #24040c',
      shadow: '0 4px 0 #190208, 0 6px 10px rgba(0,0,0,0.75)',
      curveH: 'h-2 w-full max-w-[155px]'
    },
    xl: {
      text: 'text-4xl sm:text-5xl',
      stroke: '8px #24040c',
      shadow: '0 5px 0 #190208, 0 8px 14px rgba(0,0,0,0.8)',
      curveH: 'h-2.5 w-full max-w-[210px]'
    }
  }[size];

  const handleClick = () => {
    playKubeIntroSound();
    if (onClick) onClick();
  };

  return (
    <div
      dir="rtl"
      onClick={handleClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleClick();
        }
      }}
      role="button"
      tabIndex={0}
      aria-label="كيوبي موفي - KuBe Movie"
      className={`group relative inline-flex flex-col items-start cursor-pointer select-none transition-transform duration-200 hover:scale-[1.04] active:scale-95 ${className}`}
      title="كيوبي موفي | KuBe Movie"
    >
      <div
        className={`font-kube-cartoon font-bold flex items-baseline gap-2 leading-relaxed py-0.5 ${sizeConfig.text}`}
      >
        {/* "كيوبي" - bubbly cartoon Arabic font with Camel + Burgundy gradient & thick 3D comic outline */}
        <span className="relative inline-block -rotate-3 group-hover:-rotate-1 transition-transform duration-200 px-0.5">
          <span
            aria-hidden="true"
            className="font-kube-cartoon font-bold select-none pointer-events-none"
            style={{
              WebkitTextStroke: sizeConfig.stroke,
              color: '#24040c',
              textShadow: sizeConfig.shadow
            }}
          >
            كيوبي
          </span>
          <span className="font-kube-cartoon font-bold absolute inset-0 px-0.5 text-transparent bg-clip-text bg-gradient-to-l from-[#E8C088] via-[#C68B59] via-[#9F1239] to-[#7F1D1D] select-none">
            كيوبي
          </span>
        </span>

        {/* "موفي" - pure crisp white with matching thick dark burgundy 3D comic outline */}
        <span className="relative inline-block rotate-2 group-hover:rotate-0 transition-transform duration-200 px-0.5">
          <span
            aria-hidden="true"
            className="font-kube-cartoon font-bold select-none pointer-events-none"
            style={{
              WebkitTextStroke: sizeConfig.stroke,
              color: '#24040c',
              textShadow: sizeConfig.shadow
            }}
          >
            موفي
          </span>
          <span className="font-kube-cartoon font-bold absolute inset-0 px-0.5 text-white select-none">
            موفي
          </span>
        </span>
      </div>

      {/* Clean matte Camel-to-Burgundy cartoon underline */}
      <div className={`mt-0.5 ${sizeConfig.curveH} relative overflow-hidden rounded-full`}>
        <div className="w-full h-full bg-gradient-to-l from-[#D4A373] via-[#9F1239] to-[#6B1026]" />
      </div>
    </div>
  );
};
