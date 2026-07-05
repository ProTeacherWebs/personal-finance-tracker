import React, { type ReactNode } from 'react';

interface CardProps {
    children: ReactNode;
    title?: string;
    className?: string;
}

export default function Card({ children, title, className = '' }: CardProps) {
    return (
        <div className={`bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden ${className}`}>
            {title && (
                <div className="border-b border-slate-100 px-6 py-4">
                    <h3 className="font-semibold text-slate-800 text-lg">{title}</h3>
                </div>
            )}
            <div className="p-6">
                {children}
            </div>
        </div>
    );
}