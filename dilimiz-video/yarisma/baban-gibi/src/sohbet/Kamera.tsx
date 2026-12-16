import {Audio} from '@remotion/media';
import {AbsoluteFill, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {sn} from './zaman';
import {YAZI} from '../tema';

type Props = {
	readonly children: React.ReactNode;
	/** Ekranın "donduğu" an: yakınlaşır, renkler solar, ses kesilir */
	readonly donma?: {readonly bas: number; readonly bit: number; readonly x: number; readonly y: number; readonly olcek: number};
};

// Bütün sahneyi saran sanal kamera: çok yavaş ileri kayma + donma anında yakınlaşma.
export const Kamera: React.FC<Props> = ({children, donma}) => {
	const frame = useCurrentFrame();
	const {fps, durationInFrames} = useVideoConfig();
	const surukle = interpolate(frame, [0, durationInFrames], [1, 1.035]);

	let olcek = 1;
	let solma = 0;
	if (donma) {
		const b = sn(donma.bas, fps);
		const e = sn(donma.bit, fps);
		const ic = interpolate(frame, [b, b + 10], [0, 1], {
			extrapolateLeft: 'clamp',
			extrapolateRight: 'clamp',
			easing: Easing.bezier(0.2, 0.9, 0.1, 1),
		});
		const dis = interpolate(frame, [e, e + 16], [0, 1], {
			extrapolateLeft: 'clamp',
			extrapolateRight: 'clamp',
			easing: Easing.bezier(0.45, 0, 0.2, 1),
		});
		const k = ic * (1 - dis);
		olcek = 1 + (donma.olcek - 1) * k;
		solma = k;
	}

	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
			<AbsoluteFill
				style={{
					transformOrigin: donma ? `${donma.x}px ${donma.y}px` : '50% 50%',
					scale: String(surukle * olcek),
					fontFamily: YAZI,
					filter: `saturate(${1 - solma * 0.75}) brightness(${1 - solma * 0.12})`,
				}}
			>
				{children}
			</AbsoluteFill>
			<AbsoluteFill
				style={{
					background: 'radial-gradient(70% 55% at 50% 55%, transparent 40%, rgba(0,0,0,0.75) 100%)',
					opacity: 0.35 * (1 - solma),
					pointerEvents: 'none',
				}}
			/>
			<AbsoluteFill
				style={{
					background: donma
						? `radial-gradient(80% 12% at ${(donma.x / 1080) * 100}% ${(donma.y / 1920) * 100}%, transparent 60%, rgba(3,6,14,0.9) 100%)`
						: undefined,
					opacity: solma,
					pointerEvents: 'none',
				}}
			/>
			{donma ? (
				<Sequence from={sn(donma.bas, fps)} layout="none">
					<Audio src={staticFile('sesler/donma.wav')} volume={0.9} />
				</Sequence>
			) : null}
		</AbsoluteFill>
	);
};
