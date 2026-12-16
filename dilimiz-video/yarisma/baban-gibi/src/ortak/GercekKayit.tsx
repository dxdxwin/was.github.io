import {Video} from '@remotion/media';
import {AbsoluteFill, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Zemin} from '../sohbet/Zemin';
import {RENK, YAZI} from '../tema';

// Ahmet'in arkadaşlarıyla çektiği gerçek WhatsApp ekran kaydı.
// Video 1024x1920; ekranda 0.86 ölçekle, üstte altyazıya yer kalacak şekilde durur.
export const OLCEK = 0.86;
const W = 1024 * OLCEK;
const H = 1920 * OLCEK;
const SOL = (1080 - W) / 2;
const UST = 1920 - H - 40;

type Yakin = {readonly bas: number; readonly bit: number; readonly x: number; readonly y: number; readonly olcek: number};

export const GercekKayit: React.FC<{readonly src: string; readonly yakin?: Yakin}> = ({src, yakin}) => {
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
	const ox = yakin ? yakin.x * OLCEK : W / 2;
	const oy = yakin ? yakin.y * OLCEK : H / 2;
	return (
		<AbsoluteFill style={{fontFamily: YAZI}}>
			<Zemin />
			<div
				style={{
					position: 'absolute',
					left: SOL,
					top: UST,
					width: W,
					height: H,
					borderRadius: 44,
					overflow: 'hidden',
					boxShadow: `0 0 0 3px ${RENK.altin}, 0 30px 70px rgba(0,0,0,0.55)`,
				}}
			>
				<div style={{position: 'absolute', inset: 0, scale: String(s), transformOrigin: `${ox}px ${oy}px`}}>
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
						right: 18,
						top: 18,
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
