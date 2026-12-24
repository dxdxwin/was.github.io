import type {TransitionPresentation, TransitionPresentationComponentProps} from '@remotion/transitions';
import {AbsoluteFill, interpolate} from 'remotion';

// Sahneler arası yumuşak geçiş: yeni sahne aşağıdan hafifçe kayarak belirir,
// eski sahne biraz küçülüp kararır. Bulanıklık ya da parlama yok.
type Ayar = Record<string, never>;

const Gecis: React.FC<TransitionPresentationComponentProps<Ayar>> = ({children, presentationDirection, presentationProgress: p}) => {
	if (presentationDirection === 'entering') {
		const gor = interpolate(p, [0, 0.7], [0, 1], {extrapolateRight: 'clamp'});
		return (
			<AbsoluteFill style={{opacity: gor, translate: `0 ${(1 - p) * 70}px`, scale: String(1.025 - 0.025 * p)}}>
				{children}
			</AbsoluteFill>
		);
	}
	return (
		<AbsoluteFill style={{opacity: 1 - 0.85 * p, translate: `0 ${-p * 30}px`, scale: String(1 - 0.035 * p)}}>
			{children}
		</AbsoluteFill>
	);
};

export const yumusak = (): TransitionPresentation<Ayar> => ({component: Gecis, props: {}});
