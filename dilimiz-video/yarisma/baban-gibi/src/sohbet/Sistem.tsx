import {Audio} from '@remotion/media';
import {Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {RENK} from '../tema';
import {giris, sn, yay} from './zaman';

// "Babam ayrıldı" gibi ortadaki gri bildirim
export const Sistem: React.FC<{readonly metin: string; readonly zaman: number; readonly sessiz?: boolean}> = ({metin, zaman, sessiz}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const bas = sn(zaman, fps);
	if (frame < bas) return null;
	const a = giris(frame, bas, 8);
	const p = yay(frame, bas, 14);
	return (
		<div style={{maxHeight: a * 200, marginTop: a * 28, display: 'flex', justifyContent: 'center'}}>
			<div
				style={{
					background: 'rgba(140,154,179,0.18)',
					color: RENK.yazi,
					fontSize: 38,
					fontWeight: 600,
					padding: '14px 34px',
					borderRadius: 40,
					opacity: p,
					scale: String(0.8 + 0.2 * p),
				}}
			>
				{metin}
			</div>
			{!sessiz ? (
				<Sequence from={bas} layout="none">
					<Audio src={staticFile('sesler/sistem.wav')} volume={0.5} />
				</Sequence>
			) : null}
		</div>
	);
};
