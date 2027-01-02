import {AbsoluteFill, Sequence, interpolate} from 'remotion';
import {Altyazi} from '../ortak/Altyazi';
import {Efekt} from '../ortak/Efekt';
import {Zemin} from '../sohbet/Zemin';
import {TEMEL, giris, sn, useKare, useOran, yay} from '../sohbet/zaman';
import {RENK, YAZI} from '../tema';
import {TdkKarti} from './TdkKarti';

// SAHNE 3: İnternette her gün. İki yorum kartında virgül eklenince anlam değişir.
export const Sahne3Internet: React.FC = () => {
	const frame = useKare();
	const fps = TEMEL;
	const o = useOran();
	return (
		<AbsoluteFill style={{fontFamily: YAZI}}>
			<Zemin bas={50} />
			<YorumKarti
				y={420}
				bas={1.0}
				virgulZamani={9.1}
				kullanici="okur_34"
				ozne="Komşu"
				devam=" kızına seslendi."
				anlamOnce="Biri, komşunun kızına seslendi."
				anlamSonra="Komşu, kendi kızına seslendi."
			/>
			<YorumKarti
				y={780}
				bas={14.0}
				virgulZamani={15.48}
				kullanici="gunluk.notlar"
				ozne="Yaşlı"
				devam=" adama baktı."
				anlamOnce="Biri, yaşlı adama baktı."
				anlamSonra="Yaşlı kişi, adama baktı."
			/>
			<Sequence from={Math.round(sn(19.0, fps) * o)} layout="none">
				<TdkKarti
					y={1180}
					kural="Anlam karışıklığına yol açabilecek durumlarda özneden sonra virgül konur."
					ornek="Komşu, kızına seslendi."
				/>
			</Sequence>
			<Altyazi
				y={1640}
				satirlar={[
					{metin: 'Sosyal medyada her gün binlerce cümle yanlış virgülle paylaşılıyor.', bas: 0.5, bit: 5.5, ses: 'anlatim/7.wav'},
					{metin: 'Virgül yoksa biri komşunun kızına seslenmiş. Virgül gelince seslenen komşu oluyor.', bas: 5.7, bit: 11.85, ses: 'anlatim/B.wav'},
					{metin: 'Virgül, cümlede kimin ne yaptığını belirler.', bas: 12.0, bit: 15.0, ses: 'anlatim/8.wav'},
					{metin: '“Yaşlı, adama baktı.” Burada da bakan kişi yaşlı.', bas: 15.1, bit: 18.95, ses: 'anlatim/C.wav'},
				]}
			/>
			{/* bir süre sonra sahnenin sonu yavaşça kararır */}
			<AbsoluteFill
				style={{
					background: '#000',
					opacity: interpolate(frame, [sn(22.0, fps), sn(22.8, fps)], [0, 0.3], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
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
	const frame = useKare();
	const fps = TEMEL;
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
				translate: `0 ${(1 - g) * 24}px`,
								borderLeft: '6px solid rgba(238,235,227,0.3)',
				padding: '6px 0 10px 38px',
			}}
		>
			<div style={{color: RENK.yazi, fontSize: 66, fontWeight: 700, display: 'flex', alignItems: 'baseline'}}>
				<span>{ozne}</span>
				<span
					style={{
						display: 'inline-block',
						width: virgul * 22,
						color: RENK.kirmizi,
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
					{anlamOnce}
				</div>
				<div style={{position: 'absolute', color: RENK.yazi, fontSize: 38, fontWeight: 600, opacity: anlamDegis}}>
					{anlamSonra}
				</div>
			</div>
			<Efekt ad="gelen" zaman={bas} ses={0.4} />
			<Efekt ad="tak" zaman={virgulZamani} ses={0.55} />
		</div>
	);
};
