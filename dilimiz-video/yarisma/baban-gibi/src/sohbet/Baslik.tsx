import {Audio} from '@remotion/media';
import {Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {EMOJI, KISI, Kisi, RENK} from '../tema';
import {giris, sn} from './zaman';

type Yaziyor = {readonly kim: Kisi; readonly bas: number; readonly bit: number};

type Props = {
	readonly grup: string;
	readonly uyeler: string;
	/** Belli bir saniyeden sonra üye listesi değişirse */
	readonly uyelerSonra?: {readonly zaman: number; readonly metin: string};
	readonly yaziyor: readonly Yaziyor[];
	/** Durum çubuğundaki saat */
	readonly saat?: string;
};

// Üstteki durum çubuğu + grup başlığı. Biri yazarken alt satırda "… yazıyor…" görünür.
export const Baslik: React.FC<Props> = ({grup, uyeler, uyelerSonra, yaziyor, saat = '18:10'}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const giren = giris(frame, 0, 14);

	const aktif = yaziyor.find((y) => frame >= sn(y.bas, fps) && frame < sn(y.bit, fps));
	const noktalar = '.'.repeat(1 + (Math.floor(frame / 8) % 3));
	const altSatir = aktif
		? `${aktif.kim} yazıyor${noktalar}`
		: uyelerSonra && frame >= sn(uyelerSonra.zaman, fps)
			? uyelerSonra.metin
			: uyeler;

	return (
		<div
			style={{
				position: 'absolute',
				top: 0,
				left: 0,
				right: 0,
				translate: `0 ${(1 - giren) * -60}px`,
				opacity: giren,
				background: 'rgba(14,22,38,0.92)',
				borderBottom: '2px solid rgba(255,255,255,0.06)',
				paddingBottom: 26,
			}}
		>
			<div
				style={{
					height: 90,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'space-between',
					padding: '0 70px',
					color: RENK.yazi,
					fontSize: 34,
					fontWeight: 700,
				}}
			>
				<span>{saat}</span>
				<span style={{display: 'flex', gap: 14, alignItems: 'center'}}>
					<span style={{fontSize: 28, opacity: 0.85}}>4G</span>
					<span
						style={{
							width: 58,
							height: 28,
							border: '3px solid rgba(242,245,250,0.8)',
							borderRadius: 8,
							padding: 3,
						}}
					>
						<span style={{display: 'block', width: '72%', height: '100%', background: RENK.yazi, borderRadius: 3}} />
					</span>
				</span>
			</div>
			<div style={{display: 'flex', alignItems: 'center', gap: 26, padding: '14px 50px 0'}}>
				<span style={{color: RENK.altin, fontSize: 64, fontWeight: 500, marginTop: -8}}>‹</span>
				<div
					style={{
						width: 104,
						height: 104,
						borderRadius: 52,
						background: 'linear-gradient(135deg,#2B3B5C,#1B2740)',
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						fontSize: 58,
						fontFamily: EMOJI,
					}}
				>
					🏠
				</div>
				<div style={{display: 'flex', flexDirection: 'column', gap: 4}}>
					<div style={{color: RENK.yazi, fontSize: 50, fontWeight: 800}}>{grup}</div>
					<div
						style={{
							color: aktif ? KISI[aktif.kim].renk : RENK.soluk,
							fontSize: 34,
							fontWeight: aktif ? 700 : 500,
						}}
					>
						{altSatir}
					</div>
				</div>
			</div>
			{yaziyor.map((y) => (
				<Sequence key={`${y.kim}-${y.bas}`} from={sn(y.bas, fps)} layout="none">
					<Audio src={staticFile('sesler/yaziyor.wav')} volume={0.25} />
				</Sequence>
			))}
		</div>
	);
};
