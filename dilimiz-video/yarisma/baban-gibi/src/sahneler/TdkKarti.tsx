import {useCurrentFrame} from 'remotion';
import {giris} from '../sohbet/zaman';
import {KAGIT, MUREKKEP, YAZI} from '../tema';

// TDK Yazım Kılavuzu'ndan kural kartı
export const TdkKarti: React.FC<{readonly y: number; readonly kural: string; readonly ornek: string}> = ({y, kural, ornek}) => {
	const frame = useCurrentFrame();
	const g = giris(frame, 0, 16);
	return (
		<div
			style={{
				position: 'absolute',
				left: 90,
				right: 90,
				top: y,
				opacity: g,
				translate: `0 ${(1 - g) * 20}px`,
				background: KAGIT,
				color: MUREKKEP,
				borderRadius: 8,
				padding: '28px 38px 32px',
				fontFamily: YAZI,
			}}
		>
			<div style={{fontSize: 30, fontWeight: 600, color: 'rgba(25,25,25,0.6)'}}>TDK Yazım Kılavuzu</div>
			<div style={{fontSize: 44, fontWeight: 700, lineHeight: 1.3, marginTop: 12}}>{kural}</div>
			<div style={{fontSize: 38, fontWeight: 500, marginTop: 14, color: 'rgba(25,25,25,0.7)'}}>
				Örnek: <span style={{fontWeight: 700, color: MUREKKEP}}>{ornek}</span>
			</div>
		</div>
	);
};
