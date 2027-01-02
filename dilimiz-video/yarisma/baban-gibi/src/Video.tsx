import {Audio} from '@remotion/media';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {AbsoluteFill, Easing, interpolate, staticFile} from 'remotion';
import {yumusak} from './ortak/YumusakGecis';
import {Efekt} from './ortak/Efekt';
import {Sahne0Kanca} from './sahneler/Sahne0Kanca';
import {M, Sahne1Grup} from './sahneler/Sahne1Grup';
import {Sahne2Ders} from './sahneler/Sahne2Ders';
import {Sahne3Internet} from './sahneler/Sahne3Internet';
import {Sahne4Baris} from './sahneler/Sahne4Baris';
import {Sahne5Test} from './sahneler/Sahne5Test';
import {Sahne6Cumle} from './sahneler/Sahne6Cumle';
import {Sahne8Kaynakca} from './sahneler/Sahne8Kaynakca';
import {FPS, GECIS, SAHNE, SahneAdi, TOPLAM, baslangic, kare} from './zamanlama';

// "Baban Gibi" — videonun tamamı
export const BabanGibi: React.FC = () => {
	const sahneler: {ad: SahneAdi; isim: string; icerik: React.ReactNode}[] = [
		{ad: 'kanca', isim: 'Kanca', icerik: <Sahne0Kanca />},
		{ad: 'grup', isim: 'Aile grubu', icerik: <Sahne1Grup />},
		{ad: 'ders', isim: 'Virgül dersi', icerik: <Sahne2Ders />},
		{ad: 'internet', isim: 'İnternette her gün', icerik: <Sahne3Internet />},
		{ad: 'test', isim: 'Mini test', icerik: <Sahne5Test />},
		{ad: 'baris', isim: 'Barışma', icerik: <Sahne4Baris />},
		{ad: 'cumle', isim: 'Ana cümle', icerik: <Sahne6Cumle />},
		{ad: 'kaynakca', isim: 'Kaynakça', icerik: <Sahne8Kaynakca />},
	];
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<TransitionSeries>
				{sahneler.flatMap((s, i) => [
					...(i > 0 ? [<TransitionSeries.Transition key={`g${i}`} presentation={yumusak()} timing={linearTiming({durationInFrames: GECIS, easing: Easing.bezier(0.65, 0, 0.35, 1)})} />] : []),
					<TransitionSeries.Sequence key={s.ad} name={s.isim} durationInFrames={kare(SAHNE[s.ad])}>
						{s.icerik}
					</TransitionSeries.Sequence>,
				])}
			</TransitionSeries>
			{/* geçiş "vuş" sesleri; barıştan sonra yalnızca ses ve piyano */}
			{sahneler.slice(1).filter((s) => !['baris', 'cumle', 'kaynakca'].includes(s.ad)).map((s) =>
				<Efekt key={`v${s.ad}`} ad="gecis" zaman={baslangic(s.ad) / FPS - 0.13} ses={0.35} />,
			)}
			<Muzik />
		</AbsoluteFill>
	);
};

// Anlatım (Ahmet'in sesi) olan aralıklar: [sahne, başlangıç sn, süre sn] — müzik bu sırada kısılır
const ANLATIM: [SahneAdi, number, number][] = [
	['kanca', 0, 2.85],
	['grup', 0.2, 5.0],
	['grup', 7.5, 4.35],
	['ders', 3.1, 4.2],
	['ders', 9.3, 5.2],
	['ders', 14.7, 3.1],
	['ders', 18.0, 4.7],
	['internet', 0.5, 4.95],
	['internet', 5.7, 6.05],
	['internet', 12.0, 2.9],
	['internet', 15.1, 3.65],
	['test', 0.3, 2.75],
	['test', 5.5, 3.85],
	['test', 10.1, 2.7],
	['test', 13.3, 5.25],
	['baris', 1.0, 2.9],
	['cumle', 0.3, 3.75],
	['cumle', 4.2, 2.7],
];

const K = FPS / 30; // eski 30 kare/sn ofsetlerini ölçekler

const kisma = (g: number) => {
	let k = 1;
	for (const [s, b, d] of ANLATIM) {
		const a = baslangic(s) + b * FPS;
		const e = a + d * FPS;
		k = Math.min(k, interpolate(g, [a - 8 * K, a, e, e + 10 * K], [1, 0.38, 0.38, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
	}
	return k;
};

// Fon müziği (Kevin MacLeod, CC BY 4.0): "Carefree" baştan barışmaya kadar, "Heartwarming" barışmadan sona kadar.
// "eşek" mesajında müzik aniden susar.
const Muzik: React.FC = () => {
	const grup = baslangic('grup');
	const esek = grup + Math.round(M.esek * FPS);
	const geri = grup + Math.round((M.donma + 2.3) * FPS);
	const baris = baslangic('baris');
	const kapanis = baslangic('kaynakca');
	const ses1 = (f: number) => {
		const sus = interpolate(f, [esek - 1 * K, esek, geri, geri + 30 * K], [1, 0, 0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
		const bit = interpolate(f, [baris - 15 * K, baris + 10 * K], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
		const bas = interpolate(f, [0, 8 * K], [0, 1], {extrapolateRight: 'clamp'});
		return 0.17 * sus * bit * bas * kisma(f);
	};
	const ses2 = (f: number) => {
		const g = f + baris - 10 * K;
		const gir = interpolate(g, [baris - 10 * K, baris + 20 * K], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
		const kap = interpolate(g, [kapanis - 10 * K, kapanis + 10 * K], [1, 0.55], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
		const son = interpolate(g, [TOPLAM - 50 * K, TOPLAM - 3 * K], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
		return 0.2 * gir * kap * son * kisma(g);
	};
	return (
		<>
			<Audio name="Müzik: Carefree" src={staticFile('muzik/carefree.mp3')} durationInFrames={baris + 15 * K} volume={ses1} />
			<Audio name="Müzik: Heartwarming" src={staticFile('muzik/heartwarming.mp3')} from={baris - 10 * K} durationInFrames={TOPLAM - baris + 10 * K} volume={ses2} />
		</>
	);
};
