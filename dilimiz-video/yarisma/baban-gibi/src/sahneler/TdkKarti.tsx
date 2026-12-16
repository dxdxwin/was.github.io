import {useCurrentFrame} from 'remotion';
import {giris} from '../sohbet/zaman';
import {RENK, YAZI} from '../tema';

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
				translate: `0 ${(1 - g) * 50}px`,
				background: RENK.yazi,
				color: '#111A2D',
				borderRadius: 30,
				padding: '28px 38px 32px',
				fontFamily: YAZI,
				boxShadow: '0 20px 50px rgba(0,0,0,0.4)',
				borderTop: `12px solid ${RENK.kirmizi}`,
			}}
		>
			<div style={{fontSize: 30, fontWeight: 800, letterSpacing: 3, color: RENK.kirmizi}}>TDK YAZIM KILAVUZU · VİRGÜL</div>
			<div style={{fontSize: 44, fontWeight: 700, lineHeight: 1.3, marginTop: 12}}>{kural}</div>
			<div style={{fontSize: 38, fontWeight: 500, marginTop: 14, color: '#3A4A66'}}>
				Örnek: <span style={{fontWeight: 700, color: '#111A2D'}}>{ornek}</span>
			</div>
		</div>
	);
};
