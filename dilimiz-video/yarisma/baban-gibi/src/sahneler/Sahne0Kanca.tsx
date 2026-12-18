import {Audio} from '@remotion/media';
import {AbsoluteFill, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Efekt} from '../ortak/Efekt';
import {Zemin} from '../sohbet/Zemin';
import {yay} from '../sohbet/zaman';
import {RENK, YAZI} from '../tema';

// SAHNE 0: Kanca. Video ilk saniyede merak uyandıran cümleyle açılır (Ahmet'in sesi).
const KELIMELER: {metin: string; zaman: number; renk?: string}[] = [
	{metin: 'Bir', zaman: 0.15},
	{metin: 'virgül', zaman: 0.4, renk: RENK.altin},
	{metin: 'yüzünden', zaman: 0.85},
	{metin: 'babam', zaman: 1.4},
	{metin: 'gruptan', zaman: 1.85},
	{metin: 'çıktı.', zaman: 2.3, renk: RENK.kirmizi},
];

export const Sahne0Kanca: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const sars = frame < 10 ? (1 - frame / 10) * 14 : 0;
	const satirlar = [KELIMELER.slice(0, 2), KELIMELER.slice(2, 4), KELIMELER.slice(4)];
	const sonda = interpolate(frame, [fps * 2.9, fps * 3.4], [1, 1.06], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill style={{fontFamily: YAZI}}>
			<Zemin bas={18} />
			<AbsoluteFill
				style={{
					justifyContent: 'center',
					alignItems: 'center',
					flexDirection: 'column',
					gap: 10,
					translate: `${Math.sin(frame * 2.1) * sars}px ${Math.cos(frame * 2.9) * sars}px`,
					scale: String(sonda),
				}}
			>
				{satirlar.map((satir, i) => (
					<div key={i} style={{display: "flex", gap: 24}}>
						{satir.map((k) => {
							const g = yay(frame, Math.round(k.zaman * fps), 12);
							return (
								<div
									key={k.metin}
									style={{
										fontSize: 100,
										fontWeight: 800,
										color: k.renk ?? RENK.yazi,
										opacity: Math.min(1, g * 2),
										scale: String(0.4 + 0.6 * g),
										textShadow: '0 10px 40px rgba(0,0,0,0.6)',
									}}
								>
									{k.metin}
								</div>
							);
						})}
					</div>
				))}
			</AbsoluteFill>
			<Audio src={staticFile('anlatim/3.wav')} />
			<Efekt ad="kanca" zaman={0} ses={0.6} />
		</AbsoluteFill>
	);
};
