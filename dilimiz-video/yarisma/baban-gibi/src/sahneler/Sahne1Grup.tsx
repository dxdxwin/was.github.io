import {AbsoluteFill} from 'remotion';
import {Altyazi} from '../ortak/Altyazi';
import {Efekt} from '../ortak/Efekt';
import {GercekKayit} from '../ortak/GercekKayit';

// SAHNE 1: Ahmet'in arkadaşlarıyla çektiği GERÇEK aile grubu ekran kaydı.
// Bekleme anları 6 kat hızlı, mesajların geldiği anlar normal hızda.
// "eşek" mesajında kayıt 3 saniye donar (19.4–22.4 sn) ve mesaja yaklaşılır.
export const Sahne1Grup: React.FC = () => {
	return (
		<AbsoluteFill>
			<GercekKayit src="hazir/grup_gercek.mp4" yakin={{bas: 19.3, bit: 22.7, x: 454, y: 1668, olcek: 1.3}} />
			<Altyazi
				y={200}
				satirlar={[
					{metin: 'Bu, bizim aile grubu. Genelde sessizdir. Ta ki karne gününe kadar.', bas: 0.3, bit: 5.5, ses: 'anlatim/1.wav'},
					{metin: 'Anneannem yazım konusunda ailenin en titiz insanıdır. Ama o gün…', bas: 14.3, bit: 18.7, ses: 'anlatim/2.wav'},
					{metin: 'Bir virgül yüzünden babam gruptan çıktı.', bas: 35.2, bit: 38.6, ses: 'anlatim/3.wav'},
				]}
			/>
			<Efekt ad="giden" zaman={1.1} />
			<Efekt ad="gelen" zaman={4.78} />
			<Efekt ad="gelen" zaman={6.98} />
			<Efekt ad="gelen" zaman={11.13} />
			<Efekt ad="gelen" zaman={14.43} />
			<Efekt ad="gelen" zaman={18.7} />
			<Efekt ad="donma" zaman={19.4} ses={0.6} />
			<Efekt ad="gelen" zaman={26.78} />
			<Efekt ad="gelen" zaman={28.97} />
			<Efekt ad="sistem" zaman={34.88} />
			<Efekt ad="giden" zaman={38.25} />
		</AbsoluteFill>
	);
};
