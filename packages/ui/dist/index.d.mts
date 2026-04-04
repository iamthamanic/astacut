import * as react_jsx_runtime from 'react/jsx-runtime';
import { Source } from '@astacut/shared';

interface ScoreBadgeProps {
    score: number;
    size?: 'small' | 'medium' | 'large';
}
declare function ScoreBadge({ score, size }: ScoreBadgeProps): react_jsx_runtime.JSX.Element;

interface SourceCardProps {
    source: Source;
}
declare function SourceCard({ source }: SourceCardProps): react_jsx_runtime.JSX.Element;

interface TrustIndicatorProps {
    score: number;
    showEmoji?: boolean;
}
declare function TrustIndicator({ score, showEmoji }: TrustIndicatorProps): react_jsx_runtime.JSX.Element;

export { ScoreBadge, SourceCard, TrustIndicator };
