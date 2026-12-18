import {AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Altyazi} from '../ortak/Altyazi';
import {Efekt} from '../ortak/Efekt';
import {Zemin} from '../sohbet/Zemin';
import {giris, sn, yay} from '../sohbet/zaman';
import {RENK, YAZI} from '../tema';
import {TdkKarti} from './TdkKarti';

// SAHNE 5: Mini test. İzleyiciye sorulur, 3-2-1 sayılır, virgül yerine düşer.
const SAYAC = [1.6, 2.4, 3.2]; // 3, 2, 1
const DUS = 4.0; // virgülün düştüğü an
const YANLIS = 4.9;
const DOGRU = 6.6;
const TDK = 9.6;

// Inter 800, 110 px ölçüleri
const SATIR1 = 'Yemek yiyelim';
const W1 = 788;
const SOL = (1080 - W1) / 2;
const Y1 = 560;

export const Sahne5Test: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const baslik = giris(frame, 0, 12);
	const cumle = yay(frame, sn(0.3, fps), 16);
	const d = sn(DUS, fps);
	const dus = interpolate(frame, [d, d + 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const zipla = frame >= d + 10 ? yay(frame, d + 10, 12) : 0;
	return (
		<AbsoluteFill style={{fontFamily: YAZI}}>
			<Zemin bas={60} />
			<div
				style={{
					position: 'absolute',
					top: 330,
					left: 0,
					right: 0,
					textAlign: 'center',
					color: RENK.altin,
					fontWeight: 800,
					fontSize: 54,
					letterSpacing: 4,
					opacity: baslik,
					scale: String(0.8 + 0.2 * baslik),
				}}
			>
				SENCE VİRGÜL NEREYE?
			</div>

			{/* Cümle */}
			<div style={{position: 'absolute', left: 0, right: 0, top: Y1, opacity: cumle, scale: String(0.85 + 0.15 * cumle)}}>
				<div style={{position: 'absolute', left: SOL, fontSize: 110, fontWeight: 800, color: RENK.yazi, whiteSpace: 'nowrap'}}>{SATIR1}</div>
				<div style={{position: 'absolute', left: SOL, top: 140, fontSize: 110, fontWeight: 800, color: RENK.yazi}}>çocuklar.</div>
				{/* Virgül yukarıdan düşer */}
				<div
					style={{
						position: 'absolute',
						left: SOL + W1 + 2,
						top: interpolate(dus, [0, 1], [-420, 0]),
						fontSize: 110,
						fontWeight: 800,
						color: RENK.yesil,
						opacity: dus > 0 ? 1 : 0,
						scale: String(1 + 0.8 * Math.sin(zipla * Math.PI) * (1 - zipla * 0.5)),
						textShadow: `0 0 30px ${RENK.yesil}`,
					}}
				>
					,
				</div>
				{/* Virgülün gideceği boşluk: yanıp söner */}
				{frame < d ? (
					<div
						style={{
							position: 'absolute',
							left: SOL + W1 + 4,
							top: 30,
							width: 34,
							height: 110,
							borderRadius: 10,
							border: `4px dashed ${RENK.altin}`,
							opacity: frame > sn(1.0, fps) ? 0.4 + 0.6 * Math.abs(Math.sin(frame / 6)) : 0,
						}}
					/>
				) : null}
			</div>

			{/* 3-2-1 sayaç */}
			{SAYAC.map((t, i) => {
				const b = sn(t, fps);
				if (frame < b || frame >= b + sn(0.8, fps)) return null;
				const g = yay(frame, b, 10);
				return (
					<div
						key={t}
						style={{
							position: 'absolute',
							top: 940,
							left: 0,
							right: 0,
							display: 'flex',
							justifyContent: 'center',
						}}
					>
						<div
							style={{
								width: 200,
								height: 200,
								borderRadius: 100,
								border: `8px solid ${RENK.altin}`,
								color: RENK.altin,
								fontSize: 120,
								fontWeight: 800,
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'center',
								scale: String(0.5 + 0.5 * g),
								opacity: Math.min(1, g * 2),
								background: 'rgba(5,9,22,0.6)',
							}}
						>
							{3 - i}
						</div>
					</div>
				);
			})}

			<Kart y={920} bas={YANLIS} renk={RENK.kirmizi} isaret="✗" ust="Virgül yoksa:" alt="Çocukları yiyoruz! 😱" />
			<Kart y={1130} bas={DOGRU} renk={RENK.yesil} isaret="✓" ust="Yemek yiyelim, çocuklar." alt="Çocuklara sesleniyoruz." />

			<Sequence from={sn(TDK, fps)} layout="none">
				<TdkKarti y={1350} kural="Hitap için kullanılan kelimelerden sonra virgül konur." ornek="Anneanne, virgül!" />
			</Sequence>

			{SAYAC.map((t) => (
				<Efekt key={t} ad="sayac" zaman={t} ses={0.7} />
			))}
			<Efekt ad="havalan" zaman={DUS - 0.15} ses={0.35} />
			<Efekt ad="tak" zaman={DUS + 0.33} ses={0.7} />
			<Efekt ad="cizme" zaman={YANLIS} ses={0.4} />
			<Efekt ad="dogru" zaman={DOGRU} ses={0.5} />
			<Efekt ad="gecis" zaman={TDK} ses={0.4} />

			<Altyazi
				y={1660}
				satirlar={[
					{metin: 'Sence bu cümlede virgül nereye gelmeli?', bas: 0.4, bit: 3.9},
					{metin: 'Virgül olmazsa çocukları yiyoruz!', bas: YANLIS + 0.2, bit: DOGRU + 2.6},
					{metin: 'Seslendiğimiz kişiden sonra virgül konur. Tıpkı benim mesajımdaki gibi.', bas: TDK + 0.4, bit: 15.6},
				]}
			/>
		</AbsoluteFill>
	);
};

const Kart: React.FC<{
	readonly y: number;
	readonly bas: number;
	readonly renk: string;
	readonly isaret: string;
	readonly ust: string;
	readonly alt: string;
}> = ({y, bas, renk, isaret, ust, alt}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const g = yay(frame, sn(bas, fps), 14);
	if (g <= 0.001) return null;
	return (
		<div
			style={{
				position: 'absolute',
				left: 90,
				right: 90,
				top: y,
				opacity: Math.min(1, g * 1.5),
				translate: `${(1 - g) * 80}px 0`,
				background: 'rgba(5,9,22,0.78)',
				border: `3px solid ${renk}`,
				borderRadius: 30,
				padding: '24px 34px',
				display: 'flex',
				gap: 26,
				alignItems: 'center',
			}}
		>
			<div
				style={{
					width: 80,
					height: 80,
					borderRadius: 40,
					background: renk,
					color: 'white',
					fontSize: 50,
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
				<div style={{color: RENK.soluk, fontSize: 36, fontWeight: 700}}>{ust}</div>
				<div style={{color: RENK.yazi, fontSize: 50, fontWeight: 800, marginTop: 4}}>{alt}</div>
			</div>
		</div>
	);
};
