
"use client";

import { cn } from '@/lib/utils';
import { type MoonPhase } from '@/lib/moon';

export function MoonPhaseIcon({ illumination, phase, className }: { illumination: number, phase: MoonPhase, className?: string }) {
    const r = 12; // Use a fixed radius for the viewBox
    const size = r * 2;
    
    const isWaning = phase.includes('Waning');

    // Calculate the horizontal radius of the ellipse that represents the terminator (shadow line)
    let rx = r;
    if (phase === 'Waxing Crescent' || phase === 'Waning Crescent') {
        rx = r * (1 - (illumination * 2));
    } else if (phase === 'Waxing Gibbous' || phase === 'Waning Gibbous') {
        rx = r * ((illumination * 2) - 1);
    } else if (phase === 'First Quarter' || phase === 'Last Quarter') {
        rx = 0; // Exactly a half circle
    } else if (phase === 'New Moon') {
        rx = r;
    } else if (phase === 'Full Moon') {
        rx = r;
    }

    const litSideColor = 'hsl(51 100% 85%)'; // A lighter yellow for the lit part
    const darkSideColor = 'hsl(220 10% 25%)'; // A darker grey for the shadow

    const DarkSide = () => {
         if (phase === 'New Moon') {
            return <circle cx={r} cy={r} r={r} fill={darkSideColor} />;
        }
        if (phase === 'Full Moon') {
            return null;
        }
        if (phase === 'First Quarter') {
            return <rect x={0} y={0} width={r} height={size} fill={darkSideColor} />;
        }
        if (phase === 'Last Quarter') {
            return <rect x={r} y={0} width={r} height={size} fill={darkSideColor} />;
        }
        return (
            <ellipse
                cx={r}
                cy={r}
                rx={rx}
                ry={r}
                fill={darkSideColor}
                transform={`rotate(${isWaning ? 180 : 0} ${r} ${r})`}
            />
        );
    };

    return (
        <div title={phase} className={cn("relative rounded-full", className)}>
            <svg width="100%" height="100%" viewBox={`0 0 ${size} ${size}`} className="rounded-full bg-transparent">
                 <defs>
                    <clipPath id="moon-clip-path">
                        <circle cx={r} cy={r} r={r} />
                    </clipPath>
                </defs>
                <g clipPath="url(#moon-clip-path)">
                    {/* Lit side of the moon (always a full circle) */}
                    <circle cx={r} cy={r} r={r} fill={litSideColor} />
                    {/* Dark overlay */}
                   <DarkSide />
                </g>
                <circle cx={r} cy={r} r={r-0.5} fill="none" stroke="hsl(var(--muted-foreground))" strokeWidth="0.5" opacity="0.5" />
            </svg>
        </div>
    );
}
