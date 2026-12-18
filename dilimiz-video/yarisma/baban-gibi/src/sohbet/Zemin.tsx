import {Video} from '@remotion/media';
import {AbsoluteFill, staticFile} from 'remotion';
import {RENK, YAZI} from '../tema';

// Arka plan: Ahmet'in el yazısı çekimi (bulanık, karartılmış) + lacivert örtü + soluk noktalama deseni.
// `video={false}` ile sadece düz zemin; `bas` ile çekimin hangi saniyesinden başlanacağı.
const ISARETLER = [',', '.', '?', '!', ';', ':', '…', '“', '”'];

export const Zemin: React.FC<{readonly video?: boolean; readonly bas?: number}> = ({video = true, bas = 0}) => {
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
			{video ? (
				<>
					<Video src={staticFile('hazir/arka_plan.mp4')} muted loop trimBefore={Math.round(bas * 30)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'}} />
					<AbsoluteFill style={{background: `radial-gradient(120% 70% at 50% 35%, rgba(22,34,58,0.6) 0%, rgba(14,22,38,0.82) 70%)`}} />
				</>
			) : null}
			{items}
		</AbsoluteFill>
	);
};
