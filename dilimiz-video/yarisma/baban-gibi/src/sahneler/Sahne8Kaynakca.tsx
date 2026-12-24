import {AbsoluteFill} from 'remotion';
import {Zemin} from '../sohbet/Zemin';
import {giris, useKare} from '../sohbet/zaman';
import {RENK, YAZI} from '../tema';

const KAYNAKLAR = [
	'Türk Dil Kurumu, Yazım Kılavuzu: Virgül (yazimkilavuzu.tdk.gov.tr)',
	'Türk Dil Kurumu, Güncel Türkçe Sözlük (sozluk.gov.tr)',
	'MEB, Dilimizin Zenginlikleri Projesi “Sözlük Özgürlüktür” Uygulama Kılavuzu (2026)',
	'Müzik: Kevin MacLeod (incompetech.com), “Carefree” ve “Heartwarming”, CC BY 4.0',
	'Ses efektleri: Kenney (kenney.nl), CC0',
	'Ekran kaydı ve el yazısı görüntüleri: hazırlayanın kendi çekimi',
];

// SAHNE 8: Kaynakça ve hazırlayan
export const Sahne8Kaynakca: React.FC = () => {
	const frame = useKare();
	return (
		<AbsoluteFill style={{fontFamily: YAZI}}>
			<Zemin video={false} />
			<div style={{position: 'absolute', top: 400, left: 100, right: 100}}>
				<div style={{color: RENK.yazi, fontWeight: 700, fontSize: 50, opacity: giris(frame, 0, 12)}}>Kaynakça</div>
				{KAYNAKLAR.map((k, i) => {
					const g = giris(frame, 8 + i * 6, 14);
					return (
						<div
							key={k}
							style={{
								color: RENK.soluk,
								fontSize: 38,
								fontWeight: 500,
								lineHeight: 1.35,
								marginTop: 34,
								opacity: g,
								
							}}
						>
							{k}
						</div>
					);
				})}
				<div style={{marginTop: 90, opacity: giris(frame, 34, 14)}}>
					<div style={{color: RENK.soluk, fontWeight: 600, fontSize: 38}}>Hazırlayan</div>
					<div style={{color: RENK.yazi, fontSize: 46, fontWeight: 700, marginTop: 14}}>Ahmet Çınar Çardak</div>
					<div style={{color: RENK.soluk, fontWeight: 600, fontSize: 38, marginTop: 40}}>Seslendiren</div>
					<div style={{color: RENK.yazi, fontSize: 46, fontWeight: 700, marginTop: 14}}>Ahmet Çınar Çardak</div>
				</div>
			</div>
		</AbsoluteFill>
	);
};
