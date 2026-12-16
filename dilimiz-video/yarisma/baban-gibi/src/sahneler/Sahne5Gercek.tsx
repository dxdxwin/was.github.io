import {Video} from '@remotion/media';
import {AbsoluteFill, staticFile, useCurrentFrame} from 'remotion';
import {Zemin} from '../sohbet/Zemin';
import {giris, yay} from '../sohbet/zaman';
import {RENK, YAZI} from '../tema';

// SAHNE 5: Arkadaşlarla çekilen gerçek ekran kaydı (2 kat hızlı, profil fotoğrafları bulanık).
export const Sahne5Gercek: React.FC = () => {
	const frame = useCurrentFrame();
	const g = yay(frame, 4, 22);
	const yazi = giris(frame, 0, 14);
	return (
		<AbsoluteFill style={{fontFamily: YAZI}}>
			<Zemin />
			<div style={{position: 'absolute', top: 250, left: 0, right: 0, textAlign: 'center', opacity: yazi}}>
				<div style={{color: RENK.altin, fontWeight: 800, fontSize: 46, letterSpacing: 6}}>GERÇEK EKRAN KAYDI</div>
				<div style={{color: RENK.yazi, fontWeight: 600, fontSize: 38, marginTop: 14, padding: '0 90px', lineHeight: 1.3}}>
					Mesajları arkadaşlarımızla gerçek bir grupta yazdık.
				</div>
			</div>
			<div
				style={{
					position: 'absolute',
					left: (1080 - 620) / 2,
					top: 470,
					width: 620,
					height: 1163,
					borderRadius: 54,
					overflow: 'hidden',
					border: `8px solid #0A0F1C`,
					boxShadow: `0 0 0 3px ${RENK.altin}, 0 30px 70px rgba(0,0,0,0.5)`,
					scale: String(0.85 + 0.15 * g),
					opacity: Math.min(1, g * 1.4),
					rotate: `${(1 - g) * 4}deg`,
				}}
			>
				<Video src={staticFile('hazir/gercek.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
			</div>
			<div
				style={{
					position: 'absolute',
					bottom: 130,
					left: 0,
					right: 0,
					textAlign: 'center',
					color: RENK.soluk,
					fontSize: 30,
					fontWeight: 500,
					opacity: yazi,
				}}
			>
				2 kat hızlı · Profil fotoğrafları gizlendi.
			</div>
		</AbsoluteFill>
	);
};
