
"use client";

import { cn } from '@/lib/utils';
import { type MoonPhase } from '@/lib/moon';

export function MoonPhaseIcon({ illumination, phase, className }: { illumination: number, phase: MoonPhase, className?: string }) {
    const size = className ? parseInt(className.match(/w-(\d+)/)?.[1] || '6', 10) * 4 : 24; // convert tailwind width to pixels
    const r = size / 2 - 1; // radius
    
    const isWaning = phase.includes('Waning') || phase === 'Last Quarter';
    
    let phaseValue;
    if (phase === 'New Moon') {
        phaseValue = -1;
    } else if (phase === 'First Quarter') {
        phaseValue = 0;
    } else if (phase === 'Full Moon') {
        phaseValue = 1;
    } else if (phase === 'Last Quarter') {
        phaseValue = 0;
    } else if (phase === 'Waxing Crescent' || phase === 'Waxing Gibbous') {
        // illumination goes from 0 (new) to 1 (full)
        // phaseValue should go from -1 (crescent) to 1 (gibbous)
        phaseValue = (illumination * 2) - 1;
    } else { // Waning
        // illumination goes from 1 (full) to 0 (new)
        // phaseValue should go from 1 (gibbous) to -1 (crescent)
        phaseValue = 1 - ((1 - illumination) * 2);
    }
    

    const rx = Math.abs(phaseValue * r);

    const litSideColor = 'hsl(51 100% 50%)'; // Equivalent to yellow-400 for consistency
    const darkSideColor = 'hsl(220 9% 46%)';  // Equivalent to gray-500

    return (
        <div title={phase} className={cn("relative rounded-full", className)} style={{ width: size, height: size }}>
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="rounded-full bg-transparent">
                 <defs>
                    <clipPath id="moon-clip">
                        <circle cx={size/2} cy={size/2} r={r} />
                    </clipPath>
                </defs>
                <g clipPath="url(#moon-clip)">
                    {/* Dark side of the moon */}
                    <circle cx={size/2} cy={size/2} r={r} fill={darkSideColor} />

                    {/* Lit side of the moon */}
                    <ellipse
                        cx={size/2}
                        cy={size/2}
                        rx={r}
                        ry={r}
                        fill={litSideColor}
                        transform={`rotate(${isWaning ? 180 : 0} ${size/2} ${size/2})`}
                    />
                    <ellipse
                        cx={size/2}
                        cy={size/2}
                        rx={rx}
                        ry={r}
                        fill={isWaning ? litSideColor : darkSideColor}
                         transform={`rotate(${isWaning ? 180 : 0} ${size/2} ${size/2})`}
                    />
                </g>
                <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="hsl(var(--muted-foreground))" strokeWidth="1" />
            </svg>
        </div>
    );
}
