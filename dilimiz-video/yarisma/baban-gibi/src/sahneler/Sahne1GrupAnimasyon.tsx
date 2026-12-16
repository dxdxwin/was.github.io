import {Altyazi} from '../ortak/Altyazi';
import {Baslik} from '../sohbet/Baslik';
import {GirisCubugu} from '../sohbet/Giris';
import {Kamera} from '../sohbet/Kamera';
import {Mesaj} from '../sohbet/Mesaj';
import {Sistem} from '../sohbet/Sistem';
import {Zemin} from '../sohbet/Zemin';

// SAHNE 1: "Ailem" grubu: karne günü ve virgül kazası.
// Mesajlar, arkadaşlarla çekilen gerçek kayıttaki gibi harfi harfine. Süreler saniye cinsinden.
export const Sahne1GrupAnimasyon: React.FC = () => {
	return (
		<Kamera donma={{bas: 20.1, bit: 22.8, x: 560, y: 1640, olcek: 1.16}}>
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
				<Mesaj kim="Ahmet" zaman={4.8} saat="18:08" metin="Karnemi aldım. Türkçe 5! 🎉" />
				<Mesaj kim="Anne" zaman={6.4} saat="18:08" metin="Aferin oğlum! 👏" />
				<Mesaj kim="Babam" zaman={8.0} saat="18:08" metin="ok" duzeltme={{zaman: 9.0, dogru: 'TAMAM'}} />
				<Mesaj kim="Anneanne" zaman={12.2} saat="18:09" metin="“Ok” değil, “tamam”. Bir babaya yakışır mı?" />
				<Mesaj kim="Babam" zaman={14.2} saat="18:09" metin="Tamam, anne. 😅" />
				<Mesaj kim="Anneanne" zaman={19.6} saat="18:09" metin="Oku da adam ol, baban gibi eşek olma." />
				<Mesaj kim="Anne" zaman={23.6} saat="18:09" metin="😳" sadeceEmoji />
				<Mesaj kim="Babam" zaman={26.0} saat="18:09" metin="Anne, bana eşek mi dediniz?" />
				<Sistem zaman={27.2} metin="Babam ayrıldı." />
				<Mesaj kim="Ahmet" zaman={29.4} saat="18:10" metin="Anneanne, virgül! 😅" />
			</div>
			<Baslik
				grup="Ailem"
				uyeler="Anneanne, Anne, Babam, Sen"
				uyelerSonra={{zaman: 27.2, metin: 'Anneanne, Anne, Sen'}}
				yaziyor={[
					{kim: 'Anne', bas: 5.6, bit: 6.4},
					{kim: 'Babam', bas: 7.4, bit: 8.0},
					{kim: 'Anneanne', bas: 10.4, bit: 12.2},
					{kim: 'Babam', bas: 13.4, bit: 14.2},
					{kim: 'Anneanne', bas: 17.4, bit: 19.6},
					{kim: 'Anne', bas: 23.0, bit: 23.6},
					{kim: 'Babam', bas: 24.2, bit: 24.8},
					{kim: 'Babam', bas: 25.2, bit: 26.0},
				]}
			/>
			<GirisCubugu
				yazilar={[
					{metin: 'Karnemi aldım. Türkçe 5! 🎉', bas: 3.4, bit: 4.8},
					{metin: 'Anneanne, virgül! 😅', bas: 28.2, bit: 29.4},
				]}
			/>
			<Altyazi
				y={330}
				satirlar={[
					{metin: 'Bu, bizim aile grubu. Genelde sessizdir. Ta ki karne gününe kadar.', bas: 0.4, bit: 4.4},
					{metin: 'Anneannem yazım konusunda ailenin en titiz insanıdır. Ama o gün…', bas: 15.0, bit: 19.4},
				]}
			/>
		</Kamera>
	);
};
