import {Video} from '@remotion/media';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {AbsoluteFill, staticFile} from 'remotion';
import {Sahne1Grup} from './sahneler/Sahne1Grup';
import {Sahne2Ders} from './sahneler/Sahne2Ders';
import {Sahne3Internet} from './sahneler/Sahne3Internet';
import {Sahne4Baris} from './sahneler/Sahne4Baris';
import {Sahne6Cumle} from './sahneler/Sahne6Cumle';
import {Sahne8Kaynakca} from './sahneler/Sahne8Kaynakca';
import {GECIS, SAHNE, kare} from './zamanlama';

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
		</AbsoluteFill>
	);
};
