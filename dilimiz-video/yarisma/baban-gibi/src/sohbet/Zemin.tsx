import {Video} from '@remotion/media';
import {AbsoluteFill, staticFile, useVideoConfig} from 'remotion';
import {MUREKKEP, YAZI} from '../tema';

// Arka plan: düz mürekkep rengi. İstenirse arkada Ahmet'in el yazısı çekimi (bulanık, siyah-beyaz, çok koyu).
export const Zemin: React.FC<{readonly video?: boolean; readonly bas?: number}> = ({video = true, bas = 0}) => {
	const {fps} = useVideoConfig();
	return (
	<AbsoluteFill style={{background: MUREKKEP, fontFamily: YAZI, overflow: 'hidden'}}>
		{video ? (
			<>
				<Video
					src={staticFile('hazir/arka_plan.mp4')}
					muted
					loop
					trimBefore={Math.round(bas * fps)}
					style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(1)'}}
				/>
				<AbsoluteFill style={{background: 'rgba(25,25,25,0.8)'}} />
			</>
		) : null}
	</AbsoluteFill>
);
};
