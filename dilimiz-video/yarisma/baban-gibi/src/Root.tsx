import {Composition, Folder} from 'remotion';
import {Sahne1Grup} from './Sahne1Grup';

export const RemotionRoot: React.FC = () => {
	return (
		<Folder name="Sahneler">
			<Composition
				id="Sahne1-Grup"
				component={Sahne1Grup}
				durationInFrames={735}
				fps={30}
				width={1080}
				height={1920}
			/>
		</Folder>
	);
};
