import {Composition, Folder} from 'remotion';
import {BabanGibi} from './Video';
import {Sahne0Kanca} from './sahneler/Sahne0Kanca';
import {Sahne1Grup} from './sahneler/Sahne1Grup';
import {Sahne5Test} from './sahneler/Sahne5Test';
import {Sahne2Ders} from './sahneler/Sahne2Ders';
import {Sahne3Internet} from './sahneler/Sahne3Internet';
import {Sahne4Baris} from './sahneler/Sahne4Baris';
import {Sahne6Cumle} from './sahneler/Sahne6Cumle';
import {Sahne8Kaynakca} from './sahneler/Sahne8Kaynakca';
import {SAHNE, TOPLAM, kare, FPS} from './zamanlama';

export const RemotionRoot: React.FC = () => {
	return (
		<>
			<Composition id="BabanGibi" component={BabanGibi} durationInFrames={TOPLAM} fps={FPS} width={1080} height={1920} />
			<Folder name="Sahneler">
				<Composition id="Sahne0-Kanca" component={Sahne0Kanca} durationInFrames={kare(SAHNE.kanca)} fps={FPS} width={1080} height={1920} />
				<Composition id="Sahne5-Test" component={Sahne5Test} durationInFrames={kare(SAHNE.test)} fps={FPS} width={1080} height={1920} />
				<Composition id="Sahne1-Grup" component={Sahne1Grup} durationInFrames={kare(SAHNE.grup)} fps={FPS} width={1080} height={1920} />
				<Composition id="Sahne2-Ders" component={Sahne2Ders} durationInFrames={kare(SAHNE.ders)} fps={FPS} width={1080} height={1920} />
				<Composition id="Sahne3-Internet" component={Sahne3Internet} durationInFrames={kare(SAHNE.internet)} fps={FPS} width={1080} height={1920} />
				<Composition id="Sahne4-Baris" component={Sahne4Baris} durationInFrames={kare(SAHNE.baris)} fps={FPS} width={1080} height={1920} />
				<Composition id="Sahne6-Cumle" component={Sahne6Cumle} durationInFrames={kare(SAHNE.cumle)} fps={FPS} width={1080} height={1920} />
				<Composition id="Sahne8-Kaynakca" component={Sahne8Kaynakca} durationInFrames={kare(SAHNE.kaynakca)} fps={FPS} width={1080} height={1920} />
			</Folder>
		</>
	);
};
