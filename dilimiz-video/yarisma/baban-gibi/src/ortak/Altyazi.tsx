import {TEMEL, useKare, useOran} from '../sohbet/zaman';
import {Audio} from '@remotion/media';
import {Easing, Sequence, interpolate, staticFile} from 'remotion';
import {RENK, YAZI} from '../tema';

type Satir = {readonly metin: string; readonly bas: number; readonly bit: number; readonly ses?: string};

// Anlatıcı (Ahmet) altyazısı. Ses kaydı gelince her satıra `ses: 'anlatim/1.wav'` eklenir.
export const Altyazi: React.FC<{readonly satirlar: readonly Satir[]; readonly y?: number}> = ({satirlar, y = 1560}) => {
	const frame = useKare();
	const fps = TEMEL;
	const o = useOran();
	return (
		<>
			{satirlar.map((s) => {
				const b = Math.round(s.bas * fps);
				const e = Math.round(s.bit * fps);
				const g = interpolate(frame, [b, b + 9, e - 7, e], [0, 1, 1, 0], {
					extrapolateLeft: 'clamp',
					extrapolateRight: 'clamp',
					easing: Easing.bezier(0.33, 0, 0.2, 1),
				});
				const yukari = frame < b + 9 ? (1 - g) * 14 : 0;
				return (
					<div key={s.bas}>
						{g > 0 ? (
							<div
								style={{
									position: 'absolute',
									left: 70,
									right: 70,
									top: y,
									display: 'flex',
									justifyContent: 'center',
									opacity: g,
									translate: `0 ${yukari}px`,
																	}}
							>
								<div
									style={{
										background: 'rgba(25,25,25,0.88)',
										color: RENK.yazi,
										fontFamily: YAZI,
										fontWeight: 600,
										fontSize: 44,
										lineHeight: 1.3,
										textAlign: 'center',
										padding: '18px 34px',
										borderRadius: 8,
										maxWidth: 920,
									}}
								>
									{s.metin}
								</div>
							</div>
						) : null}
						{s.ses ? (
							<Sequence from={Math.round(b * o)} layout="none">
								<Audio src={staticFile(s.ses)} />
							</Sequence>
						) : null}
					</div>
				);
			})}
		</>
	);
};
