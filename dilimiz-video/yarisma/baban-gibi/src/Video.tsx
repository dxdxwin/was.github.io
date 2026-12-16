import {Audio, Video} from '@remotion/media';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {AbsoluteFill, interpolate, staticFile} from 'remotion';
import {Sahne1Grup} from './sahneler/Sahne1Grup';
import {Sahne2Ders} from './sahneler/Sahne2Ders';
import {Sahne3Internet} from './sahneler/Sahne3Internet';
import {Sahne4Baris} from './sahneler/Sahne4Baris';
import {Sahne5Gercek} from './sahneler/Sahne5Gercek';
import {Sahne6Cumle} from './sahneler/Sahne6Cumle';
import {Sahne8Kaynakca} from './sahneler/Sahne8Kaynakca';
import {GECIS, SAHNE, TOPLAM, baslangic, kare} from './zamanlama';

// "Baban Gibi" — videonun tamamı
export const BabanGibi: React.FC = () => {
	const gecis = <TransitionSeries.Transition presentation={fade()} timing={linearTiming({durationInFrames: GECIS})} />;
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<TransitionSeries>
				<TransitionSeries.Sequence name="Giriş" durationInFrames={kare(SAHNE.giris)}>
					<Video src={staticFile('hazir/giris.mp4')} />
				</TransitionSeries.Sequence>
				{gecis}
				<TransitionSeries.Sequence name="Aile grubu" durationInFrames={kare(SAHNE.grup)}>
					<Sahne1Grup />
				</TransitionSeries.Sequence>
				{gecis}
				<TransitionSeries.Sequence name="Virgül dersi" durationInFrames={kare(SAHNE.ders)}>
					<Sahne2Ders />
				</TransitionSeries.Sequence>
				{gecis}
				<TransitionSeries.Sequence name="İnternette her gün" durationInFrames={kare(SAHNE.internet)}>
					<Sahne3Internet />
				</TransitionSeries.Sequence>
				{gecis}
				<TransitionSeries.Sequence name="Barışma" durationInFrames={kare(SAHNE.baris)}>
					<Sahne4Baris />
				</TransitionSeries.Sequence>
				{gecis}
				<TransitionSeries.Sequence name="Gerçek kayıt" durationInFrames={kare(SAHNE.gercek)}>
					<Sahne5Gercek />
				</TransitionSeries.Sequence>
				{gecis}
				<TransitionSeries.Sequence name="Ana cümle" durationInFrames={kare(SAHNE.cumle)}>
					<Sahne6Cumle />
				</TransitionSeries.Sequence>
				{gecis}
				<TransitionSeries.Sequence name="Kapanış" durationInFrames={kare(SAHNE.kapanis)}>
					<Video src={staticFile('hazir/kapanis.mp4')} />
				</TransitionSeries.Sequence>
				{gecis}
				<TransitionSeries.Sequence name="Kaynakça" durationInFrames={kare(SAHNE.kaynakca)}>
					<Sahne8Kaynakca />
				</TransitionSeries.Sequence>
			</TransitionSeries>
			<Muzik />
		</AbsoluteFill>
	);
};

// Fon müziği: girişten sonra başlar, "eşek" mesajında susar, kapanışta kısılır, sonda söner.
const Muzik: React.FC = () => {
	const bas = baslangic('grup');
	const esek = bas + kare(19.4);
	const geriGel = bas + kare(23.6);
	const kapanis = baslangic('kapanis');
	const son = TOPLAM;
	const ses = (f: number) => {
		const g = f + bas; // videodaki kare
		const SEVIYE = 0.2;
		const giris = interpolate(g, [bas, bas + 30], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
		const sus = interpolate(g, [esek - 4, esek + 2, geriGel, geriGel + 45], [1, 0, 0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
		const kis = interpolate(g, [kapanis - 10, kapanis + 10, kapanis + kare(4), kapanis + kare(4) + 20], [1, 0.35, 0.35, 0.8], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
		const sonda = interpolate(g, [son - 60, son - 5], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
		return SEVIYE * giris * sus * kis * sonda;
	};
	return <Audio name="Fon müziği" src={staticFile('sesler/muzik.wav')} from={bas} durationInFrames={TOPLAM - bas} volume={ses} />;
};
