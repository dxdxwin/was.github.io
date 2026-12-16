import {Img} from 'remotion';
import {AbsoluteFill, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Altyazi} from '../ortak/Altyazi';
import {Efekt} from '../ortak/Efekt';
import {Baslik} from '../sohbet/Baslik';
import {GirisCubugu} from '../sohbet/Giris';
import {Mesaj} from '../sohbet/Mesaj';
import {Sistem} from '../sohbet/Sistem';
import {Zemin} from '../sohbet/Zemin';
import {giris, sn} from '../sohbet/zaman';
import {ELYAZISI, RENK, YAZI} from '../tema';

const NOT_BITIS = 11.5; // notun ekranda kaldığı süre

// SAHNE 4: Ertesi sabah. Buzdolabındaki not, sonra Babam gruba geri döner.
// Anneannenin gerçek not fotoğrafı gelince: <Not fotograf="foto/not.jpg" />
export const Sahne4Baris: React.FC = () => {
	const {fps} = useVideoConfig();
	return (
		<AbsoluteFill style={{fontFamily: YAZI}}>
			<Sequence from={sn(NOT_BITIS - 0.5, fps)}>
				<GrupDevam />
			</Sequence>
			<Sequence durationInFrames={sn(NOT_BITIS, fps) + 10}>
				<Not bitis={sn(NOT_BITIS, fps)} />
			</Sequence>
			<Altyazi y={1600} satirlar={[{metin: 'Ertesi sabah buzdolabında bu not vardı.', bas: 1.0, bit: 4.2}]} />
			<Efekt ad="kagit" zaman={1.6} ses={0.5} />
		</AbsoluteFill>
	);
};

const Not: React.FC<{readonly bitis: number; readonly fotograf?: string}> = ({bitis, fotograf}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const yazi = giris(frame, 0, 14);
	const kagit = giris(frame, sn(1.4, fps), 22);
	const yakin = interpolate(frame, [sn(1.4, fps), bitis], [1.0, 1.12], {easing: Easing.inOut(Easing.quad), extrapolateRight: 'clamp'});
	const sol = interpolate(frame, [bitis - 2, bitis + 10], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const vurgu = giris(frame, sn(6.5, fps), 14);
	return (
		<AbsoluteFill style={{opacity: sol, background: 'linear-gradient(180deg,#DCE3EA 0%,#C9D2DC 100%)'}}>
			{/* buzdolabı kapağı: hafif dikey parlama */}
			<AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.55) 30%, rgba(255,255,255,0) 55%)'}} />
			<div
				style={{
					position: 'absolute',
					top: 260,
					left: 0,
					right: 0,
					textAlign: 'center',
					color: '#2B3A55',
					fontWeight: 800,
					fontSize: 52,
					letterSpacing: 4,
					opacity: yazi,
				}}
			>
				ERTESİ SABAH…
			</div>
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
						background: fotograf ? '#000' : '#FFF8E6',
						boxShadow: '0 30px 60px rgba(20,30,50,0.35)',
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
								color: '#24305E',
								backgroundImage: 'repeating-linear-gradient(transparent 0 109px, rgba(60,90,160,0.18) 109px 111px)',
								height: '100%',
							}}
						>
							Damadım,
							<br />
							Virgülü yanlış yere koymuşum. Doğrusu şu:
							<br />
							Oku da adam ol baban gibi
							<span style={{color: vurgu > 0.5 ? '#C0392B' : '#24305E', fontSize: 82 + 30 * vurgu}}>,</span> eşek olma.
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
						background: `radial-gradient(circle at 35% 30%, #FF6B6B, ${RENK.kirmizi} 60%, #8E1518)`,
						boxShadow: '0 8px 16px rgba(0,0,0,0.35)',
						opacity: kagit,
					}}
				/>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

const GrupDevam: React.FC = () => {
	return (
		<AbsoluteFill style={{fontFamily: YAZI}}>
			<Zemin />
			<div
				style={{
					position: 'absolute',
					left: 0,
					right: 0,
					top: 250,
					bottom: 192,
					padding: '0 46px 26px',
					display: 'flex',
					flexDirection: 'column',
					justifyContent: 'flex-end',
					overflow: 'hidden',
				}}
			>
				<Mesaj kim="Anne" zaman={-1} sessiz saat="18:09" metin="😳" sadeceEmoji />
				<Mesaj kim="Babam" zaman={-1} sessiz saat="18:09" metin="Anne, bana eşek mi dediniz?" />
				<Sistem zaman={-1} sessiz metin="Babam ayrıldı." />
				<Mesaj kim="Ahmet" zaman={-1} sessiz saat="18:10" metin="Anneanne, virgül! 😅" />
				<Sistem zaman={1.6} metin="Anne, Babam kişisini ekledi." />
				<Mesaj kim="Babam" zaman={4.0} saat="08:15" metin="Tamam, anne. ❤️" />
			</div>
			<Baslik
				grup="Ailem"
				saat="08:15"
				uyeler="Anneanne, Anne, Sen"
				uyelerSonra={{zaman: 1.6, metin: 'Anneanne, Anne, Babam, Sen'}}
				yaziyor={[{kim: 'Babam', bas: 2.8, bit: 4.0}]}
			/>
			<GirisCubugu yazilar={[]} />
		</AbsoluteFill>
	);
};
