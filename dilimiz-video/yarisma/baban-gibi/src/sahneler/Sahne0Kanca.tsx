import {Audio} from '@remotion/media';
import {AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Efekt} from '../ortak/Efekt';
import {Zemin} from '../sohbet/Zemin';
import {yay} from '../sohbet/zaman';
import {RENK, YAZI} from '../tema';

// SAHNE 0: Kanca. Video ilk saniyede merak uyandıran cümleyle açılır (Ahmet'in sesi).
const KELIMELER: {metin: string; zaman: number; renk?: string}[] = [
	{metin: 'Bir', zaman: 0.15},
	{metin: 'virgül', zaman: 0.4, renk: RENK.kirmizi},
	{metin: 'yüzünden', zaman: 0.85},
	{metin: 'babam', zaman: 1.4},
	{metin: 'gruptan', zaman: 1.85},
	{metin: 'çıktı.', zaman: 2.3},
];

export const Sahne0Kanca: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const satirlar = [KELIMELER.slice(0, 2), KELIMELER.slice(2, 4), KELIMELER.slice(4)];
	return (
		<AbsoluteFill style={{fontFamily: YAZI}}>
			<Zemin bas={18} />
			<AbsoluteFill
				style={{
					justifyContent: 'center',
					alignItems: 'center',
					flexDirection: 'column',
					gap: 10,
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
										translate: `0 ${(1 - Math.min(1, g)) * 24}px`,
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
