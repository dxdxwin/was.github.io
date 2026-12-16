import {AbsoluteFill} from 'remotion';
import {RENK, YAZI} from '../tema';

// Arka plan: lacivert zemin üstünde çok soluk noktalama işaretleri deseni.
const ISARETLER = [',', '.', '?', '!', ';', ':', '…', '“', '”'];

export const Zemin: React.FC = () => {
	const hucre = 120;
	const items: React.ReactNode[] = [];
	for (let y = 0; y < 18; y++) {
		for (let x = 0; x < 10; x++) {
			const i = (x * 7 + y * 3) % ISARETLER.length;
			items.push(
				<div
					key={`${x}-${y}`}
					style={{
						position: 'absolute',
						left: x * hucre + (y % 2) * 60,
						top: y * hucre,
						fontSize: 54,
						fontWeight: 800,
						color: 'white',
						opacity: 0.035,
						rotate: `${((x + y) % 5) * 9 - 18}deg`,
					}}
				>
					{ISARETLER[i]}
				</div>,
			);
		}
	}
	return (
		<AbsoluteFill
			style={{
				background: `radial-gradient(120% 70% at 50% 35%, ${RENK.zemin2} 0%, ${RENK.zemin} 70%)`,
				fontFamily: YAZI,
				overflow: 'hidden',
			}}
		>
			{items}
		</AbsoluteFill>
	);
};
