import {Img} from 'remotion';
import {AbsoluteFill, Easing, Sequence, interpolate, staticFile} from 'remotion';
import {Altyazi} from '../ortak/Altyazi';
import {Efekt} from '../ortak/Efekt';
import {GercekKayit} from '../ortak/GercekKayit';
import {TEMEL, giris, sn, useKare, useOran} from '../sohbet/zaman';
import {ELYAZISI, KAGIT, KALEM, MUREKKEP, YAZI} from '../tema';

const NOT_BITIS = 7.5; // notun ekranda kaldığı süre

// SAHNE 4: Ertesi sabah. Buzdolabındaki not, sonra Babam gruba geri döner.
// Anneannenin gerçek not fotoğrafı gelince: <Not fotograf="foto/not.jpg" />
export const Sahne4Baris: React.FC = () => {
	const fps = TEMEL;
	const o = useOran();
	return (
		<AbsoluteFill style={{fontFamily: YAZI}}>
			<Sequence from={Math.round(sn(NOT_BITIS - 0.5, fps) * o)}>
				<GercekKayit src="hazir/baris_gercek.mp4" />
				<Efekt ad="sistem" zaman={1.7} />
				<Efekt ad="gelen" zaman={4.95} />
			</Sequence>
			<Sequence durationInFrames={Math.round((sn(NOT_BITIS, fps) + 10) * o)}>
				<Not bitis={sn(NOT_BITIS, fps)} />
			</Sequence>
			<Altyazi y={1600} satirlar={[{metin: 'Ertesi sabah buzdolabında bu not vardı.', bas: 1.0, bit: 4.2, ses: 'anlatim/9.wav'}]} />
			<Efekt ad="kagit" zaman={1.6} ses={0.5} />
		</AbsoluteFill>
	);
};

const Not: React.FC<{readonly bitis: number; readonly fotograf?: string}> = ({bitis, fotograf}) => {
	const frame = useKare();
	const fps = TEMEL;
	const kagit = giris(frame, sn(1.4, fps), 22);
	const yakin = interpolate(frame, [sn(1.4, fps), bitis], [1.0, 1.12], {easing: Easing.inOut(Easing.quad), extrapolateRight: 'clamp'});
	const sol = interpolate(frame, [bitis - 2, bitis + 10], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const vurgu = giris(frame, sn(4.6, fps), 14);
	return (
		<AbsoluteFill style={{opacity: sol, background: MUREKKEP}}>
			<AbsoluteFill style={{scale: String(yakin), transformOrigin: '50% 48%'}}>
				<div
					style={{
						position: 'absolute',
						left: 120,
						right: 120,
						top: 470,
						height: 960,
						rotate: `${-2.5 + (1 - kagit) * -6}deg`,
						translate: `0 ${(1 - kagit) * 120}px`,
						opacity: kagit,
						background: fotograf ? '#000' : KAGIT,
						borderRadius: 6,
						overflow: 'hidden',
					}}
				>
					{fotograf ? (
						<Img src={staticFile(fotograf)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
					) : (
						<div
							style={{
								padding: '110px 70px',
								fontFamily: ELYAZISI,
								fontSize: 82,
								lineHeight: 1.35,
								color: MUREKKEP,
								backgroundImage: 'repeating-linear-gradient(transparent 0 109px, rgba(25,25,25,0.12) 109px 111px)',
								height: '100%',
							}}
						>
							Damadım,
							<br />
							Virgülü yanlış yere koymuşum. Doğrusu şu:
							<br />
							Oku da adam ol baban gibi
							<span style={{color: vurgu > 0.5 ? KALEM : MUREKKEP, fontSize: 82 + 30 * vurgu}}>,</span> eşek olma.
							<br />
							Torunum sana benzesin.
							<br />
							<span style={{display: 'block', textAlign: 'right', marginTop: 10}}>Anneanne</span>
						</div>
					)}
				</div>
				{/* mıknatıs */}
				<div
					style={{
						position: 'absolute',
						left: 500,
						top: 430,
						width: 84,
						height: 84,
						borderRadius: 42,
						background: KALEM,
						opacity: kagit,
					}}
				/>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
