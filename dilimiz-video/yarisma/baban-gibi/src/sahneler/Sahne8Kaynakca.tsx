import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Zemin} from '../sohbet/Zemin';
import {giris} from '../sohbet/zaman';
import {RENK, YAZI} from '../tema';

const KAYNAKLAR = [
	'Türk Dil Kurumu, Yazım Kılavuzu: Virgül (yazimkilavuzu.tdk.gov.tr)',
	'Türk Dil Kurumu, Güncel Türkçe Sözlük (sozluk.gov.tr)',
	'MEB, Dilimizin Zenginlikleri Projesi “Sözlük Özgürlüktür” Uygulama Kılavuzu (2026)',
	'Müzik: Kevin MacLeod (incompetech.com), “Carefree” ve “Heartwarming”, CC BY 4.0',
	'Ses efektleri: Kenney (kenney.nl), CC0',
	'Ekran kaydı ve el yazısı görüntüleri: Ahmet Çınar Çardak (kendi çekimi)',
];

// SAHNE 8: Kaynakça ve hazırlayan
export const Sahne8Kaynakca: React.FC = () => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{fontFamily: YAZI}}>
			<Zemin bas={10} />
			<div style={{position: 'absolute', top: 300, left: 100, right: 100}}>
				<div style={{color: RENK.altin, fontWeight: 800, fontSize: 50, letterSpacing: 6, opacity: giris(frame, 0, 12)}}>KAYNAKÇA</div>
				{KAYNAKLAR.map((k, i) => {
					const g = giris(frame, 8 + i * 6, 14);
					return (
						<div
							key={k}
							style={{
								color: RENK.yazi,
								fontSize: 38,
								fontWeight: 500,
								lineHeight: 1.35,
								marginTop: 34,
								paddingLeft: 30,
								borderLeft: `5px solid ${RENK.altin}`,
								opacity: g,
								translate: `${(1 - g) * -30}px 0`,
							}}
						>
							{k}
						</div>
					);
				})}
				<div style={{marginTop: 110, opacity: giris(frame, 34, 14)}}>
					<div style={{color: RENK.altin, fontWeight: 800, fontSize: 40, letterSpacing: 5}}>HAZIRLAYAN</div>
					<div style={{color: RENK.yazi, fontSize: 46, fontWeight: 700, marginTop: 16}}>Ahmet Çınar Çardak · 10/A</div>
					<div style={{color: RENK.soluk, fontSize: 36, fontWeight: 500, marginTop: 10, lineHeight: 1.35}}>
						Payas Mesleki ve Teknik Anadolu Lisesi
						<br />
						Bilişim Teknolojileri Alanı
					</div>
				</div>
			</div>
			<Img
				src={staticFile('logo.png')}
				style={{position: 'absolute', bottom: 150, left: 440, width: 200, height: 200, opacity: giris(frame, 40, 14)}}
			/>
		</AbsoluteFill>
	);
};
