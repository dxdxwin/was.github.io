import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Efekt} from '../ortak/Efekt';
import {Zemin} from '../sohbet/Zemin';
import {giris, sn, yay} from '../sohbet/zaman';
import {RENK, YAZI} from '../tema';

// SAHNE 6: Videonun ana cümlesi.
const SATIRLAR = [
	{metin: 'Bir virgül', renk: RENK.altin},
	{metin: 'bir aileyi', renk: RENK.yazi},
	{metin: 'küstürür de', renk: RENK.kirmizi},
	{metin: 'barıştırır da.', renk: RENK.yesil},
];

export const Sahne6Cumle: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const alt = giris(frame, sn(4.0, fps), 16);
	return (
		<AbsoluteFill style={{fontFamily: YAZI, justifyContent: 'center', alignItems: 'center'}}>
			<Zemin bas={70} />
			<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, marginTop: -120}}>
				{SATIRLAR.map((s, i) => {
					const b = sn(0.4 + i * 0.75, fps);
					const g = yay(frame, b, 16);
					return (
						<div
							key={s.metin}
							style={{
								fontSize: 112,
								fontWeight: 800,
								color: s.renk,
								opacity: Math.min(1, g * 1.5),
								translate: `0 ${(1 - g) * 50}px`,
								filter: `blur(${(1 - Math.min(1, g)) * 10}px)`,
								letterSpacing: -1,
							}}
						>
							{s.metin}
						</div>
					);
				})}
			</div>
			<div
				style={{
					position: 'absolute',
					bottom: 380,
					color: RENK.yazi,
					fontSize: 48,
					fontWeight: 600,
					opacity: alt,
					translate: `0 ${(1 - alt) * 20}px`,
					borderTop: `3px solid ${RENK.altin}`,
					paddingTop: 26,
				}}
			>
				Göndermeden önce bir kez daha oku.
			</div>
			{SATIRLAR.map((s, i) => (
				<Efekt key={s.metin} ad="tak" zaman={0.4 + i * 0.75} ses={0.25} />
			))}
		<Efekt ad="../anlatim/10" zaman={0.3} ses={1} />
			<Efekt ad="../anlatim/11" zaman={4.0} ses={1} />
		</AbsoluteFill>
	);
};
