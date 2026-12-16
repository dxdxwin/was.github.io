import {Audio} from '@remotion/media';
import {Sequence, staticFile, useVideoConfig} from 'remotion';

// Belli bir saniyede bir ses efekti çalar
export const Efekt: React.FC<{readonly ad: string; readonly zaman: number; readonly ses?: number}> = ({ad, zaman, ses = 0.5}) => {
	const {fps} = useVideoConfig();
	return (
		<Sequence from={Math.round(zaman * fps)} layout="none">
			<Audio src={staticFile(`sesler/${ad}.wav`)} volume={ses} />
		</Sequence>
	);
};
