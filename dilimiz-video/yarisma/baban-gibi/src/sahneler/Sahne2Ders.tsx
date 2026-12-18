import {Video} from '@remotion/media';
import {AbsoluteFill, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Altyazi} from '../ortak/Altyazi';
import {Efekt} from '../ortak/Efekt';
import {Zemin} from '../sohbet/Zemin';
import {giris, sn} from "../sohbet/zaman";
import {RENK, YAZI} from '../tema';
import {TdkKarti} from './TdkKarti';

// SAHNE 2: Virgül dersi. Ahmet'in el yazısı çekimiyle açılır, ardından virgül iki kelime öteye taşınır.
const USTA = 2.3; // açılıştaki el yazısı çekiminin süresi
const TASI = 8.4; // virgülün havalandığı an
const UCUS = 1.4; // uçuş süresi

// Satır yerleşimi (Inter 800, 96 px). Genişlikler yazı tipinden ölçüldü.
const SOL = 140;
const SATIR = [560, 700, 840]; // satırların üst kenarı
const GENISLIK = {s1: 723, s2: 496};

export const Sahne2Ders: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t0 = sn(TASI, fps);
	const ilerle = interpolate(frame, [t0, t0 + sn(UCUS, fps)], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.bezier(0.65, 0, 0.35, 1),
	});
	const inis = t0 + sn(UCUS, fps);
	const sonra = interpolate(frame, [inis, inis + 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const eskiGider = interpolate(frame, [inis - 12, inis], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

	// virgülün yolu: satır 1 sonundan satır 2 sonuna, yay çizerek
	// önce yükselir, sonra yana kayar, en son iner
	const yatay = interpolate(ilerle, [0.2, 0.8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad)});
	const x = interpolate(yatay, [0, 1], [SOL + GENISLIK.s1 + 2, SOL + GENISLIK.s2 + 2]);
	const y = interpolate(ilerle, [0, 1], [SATIR[0], SATIR[1]]) - Math.sin(ilerle * Math.PI) * 350;
	const buyu = 1 + Math.sin(ilerle * Math.PI) * 0.9;
	const virgulRenk = ilerle < 0.5 ? RENK.kirmizi : RENK.yesil;

	const yazi = (i: number) => giris(frame, sn(USTA + 0.3 + i * 0.25, fps), 14);
	const kartA = giris(frame, sn(USTA + 1.4, fps), 14) * eskiGider;
	const kartB = sonra;

	const grup = (renk: string, gorunur: number): React.CSSProperties => ({
		background: `rgba(${renk},${0.16 * gorunur})`,
		boxShadow: `inset 8px 0 0 rgba(${renk},${gorunur})`,
		borderRadius: 18,
	});

	const kelime = (metin: string, i: number, extra: React.CSSProperties) => (
		<div
			style={{
				position: 'absolute',
				left: SOL - 30,
				top: SATIR[i] - 14,
				padding: '0 30px',
				height: 128,
				display: 'flex',
				alignItems: 'center',
				fontSize: 96,
				fontWeight: 800,
				color: RENK.yazi,
				opacity: yazi(i),
				translate: `${(1 - yazi(i)) * -40}px 0`,
				...extra,
			}}
		>
			{metin}
		</div>
	);

	return (
		<AbsoluteFill style={{fontFamily: YAZI}}>
			<Zemin bas={30} />
			{/* Başlık */}
			<div
				style={{
					position: 'absolute',
					top: 330,
					left: 0,
					right: 0,
					textAlign: 'center',
					color: RENK.altin,
					fontWeight: 800,
					fontSize: 46,
					letterSpacing: 6,
					opacity: giris(frame, sn(USTA + 0.1, fps), 12),
				}}
			>
				AYNI KELİMELER · İKİ ANLAM
			</div>

			{/* Satırlar: önce 2+3 kırmızı grup (yanlış), sonra 1+2 yeşil grup (doğru) */}
			{kelime('Oku da adam ol', 0, grup('19,196,154', kartB))}
			{kelime('baban gibi', 1, ilerle < 0.5 ? grup('233,39,44', 1 - sonra) : grup('19,196,154', kartB))}
			{kelime('eşek olma.', 2, grup('233,39,44', 1 - sonra))}

			{/* Uçan virgül */}
			<div
				style={{
					position: 'absolute',
					left: x,
					top: y - 14,
					height: 128,
					display: 'flex',
					alignItems: 'center',
					fontSize: 96,
					fontWeight: 800,
					color: virgulRenk,
					scale: String(buyu),
					opacity: yazi(0),
					textShadow: ilerle > 0 && ilerle < 1 ? `0 0 30px ${virgulRenk}` : 'none',
				}}
			>
				,
			</div>

			{/* Anlam kartları */}
			<AnlamKarti y={1060} gorunur={kartA} renk={RENK.kirmizi} isaret="✗" baslik="Virgül burada olunca:" metin="“Baban eşek, sen onun gibi olma.”" />
			<AnlamKarti y={1060} gorunur={kartB} renk={RENK.yesil} isaret="✓" baslik="Virgül buraya taşınınca:" metin="“Baban gibi adam ol.”" />

			<Sequence from={sn(16.0, fps)} layout="none">
				<TdkKarti
					y={1290}
					kural="Sıralı cümleleri birbirinden ayırmak için virgül konur."
					ornek="Oku da adam ol baban gibi, eşek olma."
				/>
			</Sequence>

			{/* Ahmet'in el yazısı (başta) */}
			<Sequence durationInFrames={sn(USTA, fps) + 8}>
				<UstaGirisi bitis={sn(USTA, fps)} />
			</Sequence>

			<Efekt ad="havalan" zaman={TASI} ses={0.45} />
			<Efekt ad="tak" zaman={TASI + UCUS} ses={0.6} />
			<Altyazi
				satirlar={[
					{metin: 'Anneannem babama hakaret etmedi. Sadece virgülü yanlış yere koydu.', bas: USTA + 0.8, bit: USTA + 4.8, ses: 'anlatim/4.wav'},
					{metin: 'Virgülü iki kelime öteye taşıyınca cümle “Baban gibi adam ol.” oluyor.', bas: 9.9, bit: 14.6, ses: 'anlatim/5.wav'},
					{metin: 'Kelimeler aynı, anlam tam tersi.', bas: 14.7, bit: 17.9, ses: 'anlatim/6.wav'},
				]}
			/>
		</AbsoluteFill>
	);
};

const UstaGirisi: React.FC<{readonly bitis: number}> = ({bitis}) => {
	const frame = useCurrentFrame();
	const sol = interpolate(frame, [bitis - 2, bitis + 8], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const yakin = interpolate(frame, [0, bitis + 8], [1.0, 1.08]);
	return (
		<AbsoluteFill style={{opacity: sol, background: '#000'}}>
			<AbsoluteFill style={{scale: String(yakin)}}>
				<Video src={staticFile('hazir/yazi_net.mp4')} muted trimBefore={30 * 8} playbackRate={1.6} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
			</AbsoluteFill>
			<div
				style={{
					position: 'absolute',
					left: 0,
					right: 0,
					top: 300,
					display: 'flex',
					justifyContent: 'center',
					opacity: giris(frame, 4, 10),
				}}
			>
				<div
					style={{
						background: 'rgba(5,9,22,0.85)',
						color: RENK.altin,
						fontFamily: YAZI,
						fontWeight: 800,
						fontSize: 50,
						letterSpacing: 4,
						padding: '18px 36px',
						borderRadius: 20,
						border: `3px solid ${RENK.altin}`,
					}}
				>
					AYNI CÜMLE, KÂĞITTA
				</div>
			</div>
		</AbsoluteFill>
	);
};

const AnlamKarti: React.FC<{
	readonly y: number;
	readonly gorunur: number;
	readonly renk: string;
	readonly isaret: string;
	readonly baslik: string;
	readonly metin: string;
}> = ({y, gorunur, renk, isaret, baslik, metin}) => {
	if (gorunur <= 0.001) return null;
	return (
		<div
			style={{
				position: 'absolute',
				left: 90,
				right: 90,
				top: y,
				opacity: gorunur,
				translate: `0 ${(1 - gorunur) * 30}px`,
				background: 'rgba(5,9,22,0.7)',
				border: `3px solid ${renk}`,
				borderRadius: 30,
				padding: '26px 36px',
				display: 'flex',
				gap: 28,
				alignItems: 'center',
			}}
		>
			<div
				style={{
					width: 86,
					height: 86,
					borderRadius: 43,
					background: renk,
					color: 'white',
					fontSize: 54,
					fontWeight: 800,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					flexShrink: 0,
				}}
			>
				{isaret}
			</div>
			<div>
				<div style={{color: RENK.soluk, fontSize: 34, fontWeight: 600}}>{baslik}</div>
				<div style={{color: RENK.yazi, fontSize: 50, fontWeight: 700, marginTop: 4}}>{metin}</div>
			</div>
		</div>
	);
};

