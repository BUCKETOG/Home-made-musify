import React from 'react';
import { RepeatMode } from '../../types';

interface RepeatIconProps extends React.SVGProps<SVGSVGElement> {
  mode: RepeatMode;
}

const RepeatIcon: React.FC<RepeatIconProps> = ({ mode, ...props }) => (
    <div className="relative">
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="m17 2 4 4-4 4" />
            <path d="M3 11v-1a4 4 0 0 1 4-4h14" />
            <path d="m7 22-4-4 4-4" />
            <path d="M21 13v1a4 4 0 0 1-4 4H3" />
        </svg>
        {mode === 'song' && (
            <div className="absolute -top-1 -right-1 bg-green-500 text-white text-[10px] font-bold w-3.5 h-3.5 flex items-center justify-center rounded-full">
                1
            </div>
        )}
    </div>
);

export default RepeatIcon;
