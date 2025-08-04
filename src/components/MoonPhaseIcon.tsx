
"use client";

import { cn } from '@/lib/utils';
import { type MoonPhase } from '@/lib/moon';

export function MoonPhaseIcon({ illumination, phase, className }: { illumination: number, phase: MoonPhase, className?: string }) {
    const size = className ? parseInt(className.match(/w-(\d+)/)?.[1] || '6', 10) * 4 : 24; // convert tailwind width to pixels
    const r = size / 2; // radius
    
    const isWaning = phase.includes('Waning');

    // Calculate the horizontal radius of the ellipse that represents the terminator (shadow line)
    // This creates the crescent/gibbous shape.
    let rx = r;
    if (phase === 'Waxing Crescent' || phase === 'Waning Crescent') {
        // For a crescent, illumination is low (0 to 0.5). We map this to an ellipse radius.
        rx = r * (1 - (illumination * 2));
    } else if (phase === 'Waxing Gibbous' || phase === 'Waning Gibbous') {
        // For a gibbous, illumination is high (0.5 to 1). We map this to an ellipse radius.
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
        // For crescent and gibbous phases, we draw an ellipse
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
        <div title={phase} className={cn("relative rounded-full", className)} style={{ width: size, height: size, filter: 'drop-shadow(0 0 2px rgba(255,255,255,0.2))' }}>
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="rounded-full bg-transparent">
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
