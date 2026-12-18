import {AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Altyazi} from '../ortak/Altyazi';
import {Efekt} from '../ortak/Efekt';
import {Zemin} from '../sohbet/Zemin';
import {giris, sn, yay} from '../sohbet/zaman';
import {RENK, YAZI} from '../tema';
import {TdkKarti} from './TdkKarti';

// SAHNE 3: İnternette her gün. İki yorum kartında virgül eklenince anlam değişir.
export const Sahne3Internet: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	return (
		<AbsoluteFill style={{fontFamily: YAZI}}>
			<Zemin bas={50} />
			<div
				style={{
					position: 'absolute',
					top: 320,
					left: 0,
					right: 0,
					textAlign: 'center',
					color: RENK.altin,
					fontWeight: 800,
					fontSize: 46,
					letterSpacing: 6,
					opacity: giris(frame, 0, 12),
				}}
			>
				İNTERNETTE HER GÜN
			</div>
			<YorumKarti
				y={450}
				bas={1.0}
				virgulZamani={4.6}
				kullanici="okur_34"
				ozne="Komşu"
				devam=" kızına seslendi."
				anlamOnce="Biri, komşunun kızına seslendi."
				anlamSonra="Komşu, kendi kızına seslendi."
			/>
			<YorumKarti
				y={850}
				bas={7.4}
				virgulZamani={10.6}
				kullanici="gunluk.notlar"
				ozne="Yaşlı"
				devam=" adama baktı."
				anlamOnce="Biri, yaşlı adama baktı."
				anlamSonra="Yaşlı kişi, adama baktı."
			/>
			<Sequence from={sn(13.4, fps)} layout="none">
				<TdkKarti
					y={1250}
					kural="Anlam karışıklığına yol açabilecek durumlarda özneden sonra virgül konur."
					ornek="Komşu, kızına seslendi."
				/>
			</Sequence>
			<Altyazi
				y={1640}
				satirlar={[
					{metin: 'Sosyal medyada her gün binlerce cümle yanlış virgülle paylaşılıyor.', bas: 0.8, bit: 4.8, ses: 'anlatim/7.wav'},
					{metin: 'Virgül, cümlede kimin ne yaptığını belirler.', bas: 4.9, bit: 7.8, ses: 'anlatim/8.wav'},
				]}
			/>
			{/* bir süre sonra sahnenin sonu yavaşça kararır */}
			<AbsoluteFill
				style={{
					background: '#000',
					opacity: interpolate(frame, [sn(18.2, fps), sn(19, fps)], [0, 0.3], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
				}}
			/>
		</AbsoluteFill>
	);
};

const YorumKarti: React.FC<{
	readonly y: number;
	readonly bas: number;
	readonly virgulZamani: number;
	readonly kullanici: string;
	readonly ozne: string;
	readonly devam: string;
	readonly anlamOnce: string;
	readonly anlamSonra: string;
}> = ({y, bas, virgulZamani, kullanici, ozne, devam, anlamOnce, anlamSonra}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const b = sn(bas, fps);
	if (frame < b) return null;
	const g = yay(frame, b, 18);
	const v = sn(virgulZamani, fps);
	const virgul = yay(frame, v, 16);
	const anlamDegis = giris(frame, v + 10, 12);
	const anlamGider = interpolate(frame, [v, v + 8], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const vurgu = interpolate(frame, [v, v + 6, v + 30], [0, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

	return (
		<div
			style={{
				position: 'absolute',
				left: 70,
				right: 70,
				top: y,
				opacity: Math.min(1, g * 1.5),
				translate: `0 ${(1 - g) * 60}px`,
				scale: String(0.92 + 0.08 * g),
				background: '#18233A',
				borderRadius: 34,
				padding: '30px 38px 34px',
				boxShadow: `0 18px 40px rgba(0,0,0,0.35), 0 0 0 ${3 * vurgu}px ${RENK.yesil}`,
			}}
		>
			<div style={{display: 'flex', alignItems: 'center', gap: 20}}>
				<div
					style={{
						width: 70,
						height: 70,
						borderRadius: 35,
						background: 'linear-gradient(135deg,#3B4F78,#24324F)',
						color: RENK.yazi,
						fontSize: 34,
						fontWeight: 800,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
					}}
				>
					{kullanici[0].toUpperCase()}
				</div>
				<div style={{color: RENK.yazi, fontSize: 34, fontWeight: 700}}>@{kullanici}</div>
				<div style={{color: RENK.soluk, fontSize: 30, fontWeight: 500}}>· 2 dk</div>
			</div>
			<div style={{color: RENK.yazi, fontSize: 66, fontWeight: 700, marginTop: 20, display: 'flex', alignItems: 'baseline'}}>
				<span>{ozne}</span>
				<span
					style={{
						display: 'inline-block',
						width: virgul * 22,
						color: RENK.yesil,
						fontWeight: 800,
						scale: String(0.3 + virgul * 0.7 + vurgu * 0.6),
						transformOrigin: '30% 80%',
						overflow: 'visible',
					}}
				>
					{virgul > 0.01 ? ',' : ''}
				</span>
				<span style={{whiteSpace: 'pre'}}>{devam}</span>
			</div>
			<div style={{position: 'relative', height: 56, marginTop: 14}}>
				<div style={{position: 'absolute', color: RENK.soluk, fontSize: 38, fontWeight: 600, opacity: anlamGider}}>
					→ {anlamOnce}
				</div>
				<div style={{position: 'absolute', color: RENK.yesil, fontSize: 38, fontWeight: 700, opacity: anlamDegis}}>
					→ {anlamSonra}
				</div>
			</div>
			<Efekt ad="gelen" zaman={bas} ses={0.4} />
			<Efekt ad="tak" zaman={virgulZamani} ses={0.55} />
		</div>
	);
};
