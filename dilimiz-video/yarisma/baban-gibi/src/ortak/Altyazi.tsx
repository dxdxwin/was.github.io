import {Audio} from '@remotion/media';
import {Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {RENK, YAZI} from '../tema';

type Satir = {readonly metin: string; readonly bas: number; readonly bit: number; readonly ses?: string};

// Anlatıcı (Ahmet) altyazısı. Ses kaydı gelince her satıra `ses: 'anlatim/1.wav'` eklenir.
export const Altyazi: React.FC<{readonly satirlar: readonly Satir[]; readonly y?: number}> = ({satirlar, y = 1560}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	return (
		<>
			{satirlar.map((s) => {
				const b = Math.round(s.bas * fps);
				const e = Math.round(s.bit * fps);
				const g = interpolate(frame, [b, b + 6, e - 6, e], [0, 1, 1, 0], {
					extrapolateLeft: 'clamp',
					extrapolateRight: 'clamp',
				});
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
									translate: `0 ${(1 - g) * 14}px`,
								}}
							>
								<div
									style={{
										background: 'rgba(5,9,22,0.82)',
										border: '2px solid rgba(255,194,41,0.35)',
										color: RENK.yazi,
										fontFamily: YAZI,
										fontWeight: 600,
										fontSize: 44,
										lineHeight: 1.3,
										textAlign: 'center',
										padding: '18px 34px',
										borderRadius: 26,
										maxWidth: 920,
									}}
								>
									<Kelimeler metin={s.metin} ilerleme={s.ses ? (frame - b) / Math.max(1, e - b - 10) : 2} />
								</div>
							</div>
						) : null}
						{s.ses ? (
							<Sequence from={b} layout="none">
								<Audio src={staticFile(s.ses)} />
							</Sequence>
						) : null}
					</div>
				);
			})}
		</>
	);
};

// Kelime kelime vurgu: konuşma ilerledikçe kelimeler sırayla altın renge döner (karaoke).
const Kelimeler: React.FC<{readonly metin: string; readonly ilerleme: number}> = ({metin, ilerleme}) => {
	const kelimeler = metin.split(' ');
	const toplam = metin.replace(/ /g, '').length;
	let birikim = 0;
	return (
		<>
			{kelimeler.map((k, i) => {
				const bas = birikim / toplam;
				birikim += k.length;
				const bit = birikim / toplam;
				const simdi = ilerleme >= bas && ilerleme < bit;
				const gecti = ilerleme >= bit;
				return (
					<span
						key={i}
						style={{
							color: simdi ? RENK.altin : RENK.yazi,
							opacity: gecti || simdi ? 1 : 0.55,
							display: 'inline-block',
							scale: simdi ? '1.08' : '1',
							transition: 'none',
						}}
					>
						{k}
						{i < kelimeler.length - 1 ? '\u00A0' : ''}
					</span>
				);
			})}
		</>
	);
};
