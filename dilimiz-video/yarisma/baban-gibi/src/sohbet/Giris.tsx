import {useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import {RENK} from '../tema';
import {renderMetin} from './Mesaj';
import {sn} from './zaman';

type Yazi = {readonly metin: string; readonly bas: number; readonly bit: number};

// Alttaki mesaj yazma kutusu. Ahmet yazarken harfler tek tek belirir.
export const GirisCubugu: React.FC<{readonly yazilar: readonly Yazi[]}> = ({yazilar}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const aktif = yazilar.find((y) => frame >= sn(y.bas, fps) && frame < sn(y.bit, fps));
	let gorunen = '';
	if (aktif) {
		const harfler = Array.from(aktif.metin);
		const n = Math.floor(
			interpolate(frame, [sn(aktif.bas, fps), sn(aktif.bit, fps) - 6], [0, harfler.length], {
				extrapolateLeft: 'clamp',
				extrapolateRight: 'clamp',
			}),
		);
		gorunen = harfler.slice(0, n).join('');
	}
	const imlec = Math.floor(frame / 12) % 2 === 0;
	return (
		<div
			style={{
				position: 'absolute',
				left: 0,
				right: 0,
				bottom: 0,
				padding: '26px 40px 70px',
				background: 'rgba(14,22,38,0.94)',
				borderTop: '2px solid rgba(255,255,255,0.06)',
				display: 'flex',
				alignItems: 'center',
				gap: 22,
			}}
		>
			<div
				style={{
					flex: 1,
					minHeight: 96,
					borderRadius: 48,
					background: '#1B2740',
					display: 'flex',
					alignItems: 'center',
					padding: '0 38px',
					fontSize: 42,
					color: gorunen ? RENK.yazi : RENK.soluk,
					fontWeight: 500,
				}}
			>
				{gorunen ? renderMetin(gorunen) : 'Mesaj yaz'}
				{aktif ? (
					<span style={{width: 4, height: 50, background: RENK.altin, marginLeft: 4, opacity: imlec ? 1 : 0}} />
				) : null}
			</div>
			<div
				style={{
					width: 96,
					height: 96,
					borderRadius: 48,
					background: aktif ? RENK.altin : '#26344F',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					color: aktif ? RENK.gidenYazi : RENK.soluk,
					fontSize: 46,
					fontWeight: 800,
				}}
			>
				➤
			</div>
		</div>
	);
};
