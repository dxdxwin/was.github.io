import {Audio} from '@remotion/media';
import {Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {EMOJI, KISI, Kisi, RENK} from '../tema';
import {giris, sn, yay} from './zaman';

type Props = {
	readonly kim: Kisi;
	readonly metin: string;
	/** Mesajın ekrana düştüğü saniye */
	readonly zaman: number;
	/** Saat damgası */
	readonly saat?: string;
	/** Yalnızca emoji ise büyük ve balonsuz gösterilir */
	readonly sadeceEmoji?: boolean;
	/** Mesajın üstüne çizilen kırmızı çizgi + yanına gelen yeşil düzeltme */
	readonly duzeltme?: {readonly zaman: number; readonly dogru: string};
	readonly sessiz?: boolean;
};

export const Mesaj: React.FC<Props> = ({kim, metin, zaman, saat = '19:42', sadeceEmoji, duzeltme, sessiz}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const bas = sn(zaman, fps);
	if (frame < bas) return null;

	const benim = kim === 'Ahmet';
	const acilma = giris(frame, bas, 8); // yer açma (üsttekileri yukarı iter)
	const pit = yay(frame, bas, 14); // balonun kendisi
	const kisi = KISI[kim];

	const cizBas = duzeltme ? sn(duzeltme.zaman, fps) : 0;
	const ciz = duzeltme ? giris(frame, cizBas, 7) : 0;
	const damga = duzeltme ? yay(frame, cizBas + 6, 16) : 0;

	return (
		<div
			style={{
				maxHeight: acilma * 420,
				overflow: 'visible',
				display: 'flex',
				flexDirection: 'row',
				justifyContent: benim ? 'flex-end' : 'flex-start',
				alignItems: 'flex-end',
				gap: 18,
				marginTop: acilma * 22,
			}}
		>
			{!benim ? (
				<div
					style={{
						width: 84,
						height: 84,
						borderRadius: 42,
						background: '#26344F',
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						fontSize: 50,
						fontFamily: EMOJI,
						flexShrink: 0,
						opacity: pit,
					}}
				>
					{kisi.avatar}
				</div>
			) : null}
			<div
				style={{
					position: 'relative',
					maxWidth: 780,
					scale: String(0.7 + 0.3 * pit),
					opacity: Math.min(1, pit * 1.6),
					transformOrigin: benim ? '100% 100%' : '0% 100%',
					translate: `0 ${(1 - pit) * 30}px`,
				}}
			>
				{sadeceEmoji ? (
					<div style={{fontSize: 150, fontFamily: EMOJI, lineHeight: 1.1}}>{metin}</div>
				) : (
					<div
						style={{
							background: benim ? RENK.giden : RENK.gelen,
							color: benim ? RENK.gidenYazi : RENK.yazi,
							borderRadius: 38,
							borderBottomLeftRadius: benim ? 38 : 10,
							borderBottomRightRadius: benim ? 10 : 38,
							padding: '22px 32px 16px',
							boxShadow: '0 10px 30px rgba(0,0,0,0.28)',
						}}
					>
						{!benim ? (
							<div style={{fontSize: 32, fontWeight: 700, color: kisi.renk, marginBottom: 6}}>{kim}</div>
						) : null}
						<div style={{fontSize: 48, fontWeight: 500, lineHeight: 1.28, position: 'relative', display: 'inline-block'}}>
							{renderMetin(metin)}
							{duzeltme ? (
								<div
									style={{
										position: 'absolute',
										left: -6,
										top: '52%',
										height: 7,
										borderRadius: 4,
										width: `calc(${ciz * 100}% + 12px)`,
										background: RENK.kirmizi,
									}}
								/>
							) : null}
						</div>
						<div
							style={{
								fontSize: 26,
								textAlign: 'right',
								marginTop: 4,
								color: benim ? 'rgba(17,26,45,0.55)' : RENK.soluk,
								fontWeight: 500,
							}}
						>
							{saat}
						</div>
					</div>
				)}
				{duzeltme && frame >= cizBas + 6 ? (
					<div
						style={{
							position: 'absolute',
							left: '100%',
							top: '18%',
							marginLeft: 26,
							background: RENK.yesil,
							color: 'white',
							fontWeight: 800,
							fontSize: 52,
							letterSpacing: 2,
							padding: '14px 28px',
							borderRadius: 18,
							whiteSpace: 'nowrap',
							rotate: `${-8 + (1 - damga) * -14}deg`,
							scale: String(0.4 + 0.6 * damga),
							opacity: Math.min(1, damga * 2),
							boxShadow: '0 12px 34px rgba(19,196,154,0.45)',
						}}
					>
						{duzeltme.dogru}
					</div>
				) : null}
			</div>
			{!sessiz ? (
				<Sequence from={bas} layout="none">
					<Audio src={staticFile(benim ? 'sesler/giden.wav' : 'sesler/gelen.wav')} volume={0.55} />
				</Sequence>
			) : null}
			{duzeltme ? (
				<>
					<Sequence from={cizBas} layout="none">
						<Audio src={staticFile('sesler/cizme.wav')} volume={0.35} />
					</Sequence>
					<Sequence from={cizBas + 6} layout="none">
						<Audio src={staticFile('sesler/damga.wav')} volume={0.45} />
					</Sequence>
				</>
			) : null}
		</div>
	);
};

// Emojileri renkli emoji yazı tipiyle göster
const EMOJI_RE = /(\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic})*)/u;
export const renderMetin = (s: string) =>
	s.split(EMOJI_RE).map((p, i) =>
		EMOJI_RE.test(p) ? (
			<span key={i} style={{fontFamily: EMOJI}}>
				{p}
			</span>
		) : (
			<span key={i}>{p}</span>
		),
	);
