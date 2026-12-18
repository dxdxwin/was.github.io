import {Video} from '@remotion/media';
import {AbsoluteFill, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Zemin} from '../sohbet/Zemin';
import {RENK, YAZI} from '../tema';

// Ahmet'in arkadaşlarıyla çektiği gerçek WhatsApp ekran kaydı.
// Video 1080x1920, tam ekran. Sadece profil fotoğrafları bulanık.
export const OLCEK = 1;
const W = 1080;
const H = 1920;
const SOL = 0;
const UST = 0;

type Yakin = {readonly bas: number; readonly bit: number; readonly x: number; readonly y: number; readonly olcek: number};

export const GercekKayit: React.FC<{readonly src: string; readonly yakin?: Yakin; readonly vurgular?: readonly number[]; readonly sarsinti?: number}> = ({src, yakin, vurgular = [], sarsinti}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	// Kaydın içindeki bir noktaya (video pikseli) yaklaş
	let s = 1;
	let k = 0;
	if (yakin) {
		const b = yakin.bas * fps;
		const e = yakin.bit * fps;
		k = interpolate(frame, [b, b + 12, e - 10, e], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
		s = 1 + (yakin.olcek - 1) * k;
	}
	// Her yeni mesajda kısa bir "nabız" yakınlaşması (alt kısma doğru)
	let nabiz = 0;
	for (const v of vurgular) {
		const d = frame - v * fps;
		if (d >= 0 && d < 14) nabiz = Math.max(nabiz, Math.sin((d / 14) * Math.PI));
	}
	s *= 1 + 0.035 * nabiz;
	// Sarsıntı (ör. "eşek" mesajı)
	let sx = 0;
	let sy = 0;
	if (sarsinti !== undefined) {
		const d = frame - sarsinti * fps;
		if (d >= 0 && d < 12) {
			const g = 1 - d / 12;
			sx = Math.sin(d * 2.7) * 18 * g;
			sy = Math.cos(d * 3.3) * 12 * g;
		}
	}
	const ox = yakin ? yakin.x * OLCEK : W / 2;
	const oy = yakin ? yakin.y * OLCEK : H / 2;
	return (
		<AbsoluteFill style={{fontFamily: YAZI}}>
			<Zemin video={false} />
			<div
				style={{
					position: 'absolute',
					left: SOL,
					top: UST,
					width: W,
					height: H,
					overflow: 'hidden',
				}}
			>
				<div style={{position: 'absolute', inset: 0, scale: String(s), translate: `${sx}px ${sy}px`, transformOrigin: yakin && k > 0 ? `${ox}px ${oy}px` : '50% 85%'}}>
					<Video src={staticFile(src)} muted style={{width: '100%', height: '100%'}} />
				</div>
				{k > 0 ? (
					<div
						style={{
							position: 'absolute',
							inset: 0,
							opacity: k,
							background: `radial-gradient(ellipse 70% 14% at ${ox}px ${oy}px, rgba(0,0,0,0) 40%, rgba(0,0,0,0.6) 100%)`,
						}}
					/>
				) : null}
				<div
					style={{
						position: 'absolute',
						right: 230,
						top: 52,
						background: 'rgba(5,9,22,0.78)',
						border: `2px solid ${RENK.altin}`,
						color: RENK.altin,
						fontWeight: 800,
						fontSize: 24,
						letterSpacing: 2,
						padding: '8px 16px',
						borderRadius: 14,
						display: 'flex',
						alignItems: 'center',
						gap: 10,
					}}
				>
					<span style={{width: 12, height: 12, borderRadius: 6, background: RENK.kirmizi}} />
					GERÇEK KAYIT
				</div>
			</div>
		</AbsoluteFill>
	);
};

export const KAYIT_UST = UST;
