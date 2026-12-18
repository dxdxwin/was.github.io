import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Altyazi} from '../ortak/Altyazi';
import {Efekt} from '../ortak/Efekt';
import {GercekKayit} from '../ortak/GercekKayit';
import {giris, sn, yay} from '../sohbet/zaman';
import {RENK, YAZI} from '../tema';

// SAHNE 1: Ahmet'in arkadaşlarıyla çektiği GERÇEK aile grubu ekran kaydı.
// Bekleme anları 10 kat hızlı, mesajların geldiği anlar normal hızda.
// "eşek" mesajından sonra kayıt 2 saniye donar (13.4–15.4 sn) ve mesaja yaklaşılır.
export const M = {
	karne: 0.7,
	aferin: 3.04,
	ok: 4.57,
	okDegil: 7.21,
	tamam: 9.51,
	esek: 12.16,
	donma: 13.4,
	saskin: 17.93,
	esekMi: 19.59,
	ayrildi: 23.44,
	virgul: 25.64,
} as const;

export const Sahne1Grup: React.FC = () => {
	return (
		<AbsoluteFill>
			<GercekKayit
				src="hazir/grup_gercek.mp4"
				yakin={{bas: M.donma - 0.1, bit: M.donma + 2.2, x: 470, y: 1650, olcek: 1.3}}
				vurgular={[M.karne, M.aferin, M.ok, M.okDegil, M.tamam, M.saskin, M.esekMi, M.ayrildi, M.virgul]}
				sarsinti={M.esek}
			/>
			<KirmiziFlas zaman={M.esek} />
			<OkEtiketi bas={M.ok + 0.4} bit={M.okDegil + 1.4} />
			<Altyazi
				y={200}
				satirlar={[
					{metin: 'Bu, bizim aile grubu. Genelde sessizdir. Ta ki karne gününe kadar.', bas: 0.2, bit: 5.4, ses: 'anlatim/1.wav'},
					{metin: 'Anneannem yazım konusunda ailenin en titiz insanıdır. Ama o gün…', bas: 7.5, bit: 12.0, ses: 'anlatim/2.wav'},
				]}
			/>
			<Efekt ad="giden" zaman={M.karne} />
			<Efekt ad="gelen" zaman={M.aferin} />
			<Efekt ad="gelen" zaman={M.ok} />
			<Efekt ad="cizme" zaman={M.ok + 0.5} ses={0.35} />
			<Efekt ad="damga" zaman={M.ok + 1.0} ses={0.4} />
			<Efekt ad="gelen" zaman={M.okDegil} />
			<Efekt ad="gelen" zaman={M.tamam} />
			<Efekt ad="gelen" zaman={M.esek} />
			<Efekt ad="donma" zaman={M.donma} ses={0.7} />
			<Efekt ad="gelen" zaman={M.saskin} />
			<Efekt ad="gelen" zaman={M.esekMi} />
			<Efekt ad="sistem" zaman={M.ayrildi} ses={0.6} />
			<Efekt ad="giden" zaman={M.virgul} />
		</AbsoluteFill>
	);
};

// "eşek" mesajı düşünce ekran kısa bir an kırmızı parlar
const KirmiziFlas: React.FC<{readonly zaman: number}> = ({zaman}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const b = sn(zaman, fps);
	const o = interpolate(frame, [b, b + 2, b + 14], [0, 0.35, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	if (o <= 0) return null;
	return <AbsoluteFill style={{background: `radial-gradient(80% 60% at 50% 80%, rgba(233,39,44,${o}) 0%, rgba(233,39,44,${o * 0.4}) 100%)`}} />;
};

// Babam "ok" yazınca üstte çıkan düzeltme etiketi: ok → tamam
const OkEtiketi: React.FC<{readonly bas: number; readonly bit: number}> = ({bas, bit}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const b = sn(bas, fps);
	const e = sn(bit, fps);
	if (frame < b || frame > e + 10) return null;
	const g = yay(frame, b, 16);
	const cik = interpolate(frame, [e, e + 10], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const ciz = giris(frame, b + sn(0.5, fps), 8);
	const yeni = yay(frame, b + sn(1.0, fps), 14);
	return (
		<div
			style={{
				position: 'absolute',
				top: 380,
				left: 0,
				right: 0,
				display: 'flex',
				justifyContent: 'center',
				opacity: Math.min(1, g * 1.5) * cik,
				scale: String(0.7 + 0.3 * g),
				fontFamily: YAZI,
			}}
		>
			<div
				style={{
					display: 'flex',
					alignItems: 'center',
					gap: 26,
					background: 'rgba(5,9,22,0.9)',
					border: `3px solid ${RENK.altin}`,
					borderRadius: 30,
					padding: '22px 40px',
					boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
				}}
			>
				<div style={{position: 'relative', color: RENK.kirmizi, fontSize: 64, fontWeight: 800}}>
					ok
					<div
						style={{
							position: 'absolute',
							left: -6,
							top: '52%',
							height: 8,
							width: `${ciz * 110}%`,
							background: RENK.kirmizi,
							borderRadius: 4,
						}}
					/>
				</div>
				<div style={{color: RENK.soluk, fontSize: 54, fontWeight: 800}}>→</div>
				<div style={{color: RENK.yesil, fontSize: 64, fontWeight: 800, scale: String(yeni), opacity: Math.min(1, yeni)}}>tamam ✓</div>
			</div>
		</div>
	);
};
