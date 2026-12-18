import {Audio} from '@remotion/media';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {MUREKKEP} from './tema';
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
		{ad: 'giris', isim: 'Logo', icerik: <LogoGirisi />},
		{ad: 'grup', isim: 'Aile grubu', icerik: <Sahne1Grup />},
		{ad: 'ders', isim: 'Virgül dersi', icerik: <Sahne2Ders />},
		{ad: 'internet', isim: 'İnternette her gün', icerik: <Sahne3Internet />},
		{ad: 'test', isim: 'Mini test', icerik: <Sahne5Test />},
		{ad: 'baris', isim: 'Barışma', icerik: <Sahne4Baris />},
		{ad: 'cumle', isim: 'Ana cümle', icerik: <Sahne6Cumle />},
		{ad: 'kapanis', isim: 'Kapanış', icerik: <Logo />},
		{ad: 'kaynakca', isim: 'Kaynakça', icerik: <Sahne8Kaynakca />},
	];
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<TransitionSeries>
				{sahneler.flatMap((s, i) => [
					...(i > 0 ? [<TransitionSeries.Transition key={`g${i}`} presentation={fade()} timing={linearTiming({durationInFrames: GECIS})} />] : []),
					<TransitionSeries.Sequence key={s.ad} name={s.isim} durationInFrames={kare(SAHNE[s.ad])}>
						{s.icerik}
					</TransitionSeries.Sequence>,
				])}
			</TransitionSeries>
			{/* geçiş "vuş" sesleri */}
			{sahneler.slice(1).map((s) =>
				s.ad === 'kapanis' ? null : <Efekt key={`v${s.ad}`} ad="gecis" zaman={(baslangic(s.ad) - 4) / FPS} ses={0.35} />,
			)}
			<Muzik />
		</AbsoluteFill>
	);
};

// Logo: düz zemin üzerinde okul amblemi (giriş jingle'ı ile)
const LogoGirisi: React.FC = () => (
	<AbsoluteFill>
		<Logo />
		<Audio src={staticFile('sesler/jingle.wav')} volume={0.55} />
	</AbsoluteFill>
);

const Logo: React.FC = () => {
	const frame = useCurrentFrame();
	const g = interpolate(frame, [0, 14], [0, 1], {extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill style={{background: MUREKKEP, justifyContent: 'center', alignItems: 'center'}}>
			<Img src={staticFile('logo.png')} style={{width: 380, height: 380, opacity: g, scale: String(0.96 + 0.04 * g)}} />
		</AbsoluteFill>
	);
};

// Anlatım (Ahmet'in sesi) olan aralıklar: [sahne, başlangıç sn, süre sn] — müzik bu sırada kısılır
const ANLATIM: [SahneAdi, number, number][] = [
	['kanca', 0, 3.0],
	['grup', 0.2, 5.1],
	['grup', 7.5, 4.3],
	['ders', 3.1, 3.75],
	['ders', 9.9, 4.65],
	['ders', 14.7, 3.05],
	['internet', 0.8, 3.95],
	['internet', 4.9, 2.7],
	['test', 0.4, 2.15],
	['test', 5.1, 2.05],
	['test', 10.0, 4.2],
	['baris', 1.0, 2.8],
	['cumle', 0.3, 3.45],
	['cumle', 4.0, 3.1],
];

const kisma = (g: number) => {
	let k = 1;
	for (const [s, b, d] of ANLATIM) {
		const a = baslangic(s) + b * FPS;
		const e = a + d * FPS;
		k = Math.min(k, interpolate(g, [a - 8, a, e, e + 10], [1, 0.38, 0.38, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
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
	const kapanis = baslangic('kapanis');
	const ses1 = (f: number) => {
		const sus = interpolate(f, [esek - 1, esek, geri, geri + 30], [1, 0, 0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
		const bit = interpolate(f, [baris - 15, baris + 10], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
		const bas = interpolate(f, [0, 8], [0, 1], {extrapolateRight: 'clamp'});
		return 0.17 * sus * bit * bas * kisma(f);
	};
	const ses2 = (f: number) => {
		const g = f + baris - 10;
		const gir = interpolate(g, [baris - 10, baris + 20], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
		const kap = interpolate(g, [kapanis - 10, kapanis + 10], [1, 0.55], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
		const son = interpolate(g, [TOPLAM - 50, TOPLAM - 3], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
		return 0.2 * gir * kap * son * kisma(g);
	};
	return (
		<>
			<Audio name="Müzik: Carefree" src={staticFile('muzik/carefree.mp3')} durationInFrames={baris + 15} volume={ses1} />
			<Audio name="Müzik: Heartwarming" src={staticFile('muzik/heartwarming.mp3')} from={baris - 10} durationInFrames={TOPLAM - baris + 10} volume={ses2} />
		</>
	);
};
