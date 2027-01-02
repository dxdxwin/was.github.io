import {AbsoluteFill, Sequence, interpolate} from 'remotion';
import {Altyazi} from '../ortak/Altyazi';
import {Efekt} from '../ortak/Efekt';
import {Zemin} from '../sohbet/Zemin';
import {TEMEL, sn, useKare, useOran, yay} from '../sohbet/zaman';
import {RENK, YAZI} from '../tema';
import {TdkKarti} from './TdkKarti';

// SAHNE 5: Mini test. İzleyiciye sorulur, 3-2-1 sayılır, virgül yerine düşer.
const SAYAC = [3.2, 3.85, 4.5]; // 3, 2, 1
const DUS = 8.75; // virgül, yanlış hâl anlatıldıktan sonra düşer
const YANLIS = 5.3;
const DOGRU = 9.2;
const TDK = 12.3;

// Inter 800, 110 px ölçüleri
const SATIR1 = 'Anne';
const SATIR2 = 'babam geldi.';
const W1 = 290; // "Anne"
const SOL = (1080 - 706) / 2; // en uzun satır "babam geldi." (706 px)
const Y1 = 560;

export const Sahne5Test: React.FC = () => {
	const frame = useKare();
	const fps = TEMEL;
	const o = useOran();
	const cumle = yay(frame, sn(0.3, fps), 16);
	const d = sn(DUS, fps);
	const dus = interpolate(frame, [d, d + 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const zipla = frame >= d + 10 ? yay(frame, d + 10, 12) : 0;
	return (
		<AbsoluteFill style={{fontFamily: YAZI}}>
			<Zemin bas={60} />

			{/* Cümle */}
			<div style={{position: 'absolute', left: 0, right: 0, top: Y1, opacity: cumle, scale: String(0.85 + 0.15 * cumle)}}>
				<div style={{position: 'absolute', left: SOL, fontSize: 110, fontWeight: 800, color: RENK.yazi, whiteSpace: 'nowrap'}}>{SATIR1}</div>
				<div style={{position: 'absolute', left: SOL, top: 140, fontSize: 110, fontWeight: 800, color: RENK.yazi}}>{SATIR2}</div>
				{/* Virgül yukarıdan düşer */}
				<div
					style={{
						position: 'absolute',
						left: SOL + W1 + 2,
						top: interpolate(dus, [0, 1], [-420, 0]),
						fontSize: 110,
						fontWeight: 800,
						color: RENK.kirmizi,
						opacity: dus > 0 ? 1 : 0,
						scale: String(1 + 0.8 * Math.sin(zipla * Math.PI) * (1 - zipla * 0.5)),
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
							borderRadius: 4,
							border: `4px dashed ${RENK.soluk}`,
							opacity: frame > sn(1.0, fps) ? 0.4 + 0.6 * Math.abs(Math.sin(frame / 6)) : 0,
						}}
					/>
				) : null}
			</div>

			{/* 3-2-1 sayaç */}
			{SAYAC.map((t, i) => {
				const b = sn(t, fps);
				if (frame < b || frame >= b + sn(0.65, fps)) return null;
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
								color: RENK.yazi,
								fontSize: 160,
								fontWeight: 800,
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'center',
								scale: String(0.5 + 0.5 * g),
								opacity: Math.min(1, g * 2),
							}}
						>
							{3 - i}
						</div>
					</div>
				);
			})}

			<Kart y={920} bas={YANLIS} renk={RENK.kirmizi} isaret="" ust="Anne babam geldi." alt="Annemle babam ikisi de geldi." />
			<Kart y={1130} bas={DOGRU} renk={RENK.yesil} isaret="" ust="Anne, babam geldi." alt="Anneme seslenip babamın geldiğini söylüyorum." />

			<Sequence from={Math.round(sn(TDK, fps) * o)} layout="none">
				<TdkKarti y={1350} kural="Hitap için kullanılan kelimelerden sonra virgül konur." ornek="Anne, babam geldi." />
			</Sequence>

			{SAYAC.map((t) => (
				<Efekt key={t} ad="sayac" zaman={t} ses={0.7} />
			))}
			<Efekt ad="havalan" zaman={DUS - 0.15} ses={0.35} />
			<Efekt ad="tak" zaman={DUS + 0.33} ses={0.7} />
			<Efekt ad="cizme" zaman={YANLIS} ses={0.4} />
			<Efekt ad="dogru" zaman={DOGRU + 0.1} ses={0.35} />
			<Efekt ad="gecis" zaman={TDK} ses={0.4} />

			<Altyazi
				y={1660}
				satirlar={[
					{metin: 'Sence bu cümlede virgül nereye gelmeli?', bas: 0.3, bit: 3.3, ses: 'anlatim/12.wav'},
					{metin: 'Virgül olmazsa annem de babam da gelmiş oluyor.', bas: YANLIS + 0.2, bit: YANLIS + 3.2, ses: 'anlatim/13.wav'},
					{metin: 'Virgülle ise anneme sesleniyorum.', bas: DOGRU + 0.2, bit: DOGRU + 3.0, ses: 'anlatim/D.wav'},
					{metin: 'Seslendiğimiz kişiden sonra virgül konur. Tıpkı benim mesajımdaki gibi.', bas: TDK + 0.3, bit: 18.2, ses: 'anlatim/14.wav'},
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
	const frame = useKare();
	const fps = TEMEL;
	const g = yay(frame, sn(bas, fps), 14);
	const solgun = interpolate(frame, [sn(TDK, fps), sn(TDK, fps) + 12], [1, 0.4], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	if (g <= 0.001) return null;
	return (
		<div
			style={{
				position: 'absolute',
				left: 110,
				right: 90,
				top: y,
				opacity: Math.min(1, g * 1.5) * solgun,
				translate: `0 ${(1 - Math.min(1, g)) * 20}px`,
				borderLeft: `6px solid ${renk}`,
				paddingLeft: 32,
			}}
		>
			<div style={{color: RENK.soluk, fontSize: 36, fontWeight: 600}}>{ust}</div>
			<div style={{color: RENK.yazi, fontSize: 50, fontWeight: 700, marginTop: 4}}>{alt}</div>
		</div>
	);
};
