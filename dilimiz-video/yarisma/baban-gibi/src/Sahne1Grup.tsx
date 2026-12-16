import {Baslik} from './sohbet/Baslik';
import {GirisCubugu} from './sohbet/Giris';
import {Kamera} from './sohbet/Kamera';
import {Mesaj} from './sohbet/Mesaj';
import {Sistem} from './sohbet/Sistem';
import {Zemin} from './sohbet/Zemin';

// SAHNE 1: "Aile (Ciddi)" grubu — karne günü ve virgül kazası.
// Mesajlar SENARYO.md'deki gibi harfi harfine. Süreler saniye cinsinden.
export const Sahne1Grup: React.FC = () => {
	return (
		<Kamera donma={{bas: 13.9, bit: 16.4, x: 560, y: 1640, olcek: 1.16}}>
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
				<Mesaj kim="Ahmet" zaman={1.5} metin="Karnemi aldım. Türkçe 5! 🎉" />
				<Mesaj kim="Annem" zaman={3.0} metin="Aferin oğlum! 👏" />
				<Mesaj kim="Babam" zaman={4.8} metin="ok" duzeltme={{zaman: 5.8, dogru: 'TAMAM'}} />
				<Mesaj kim="Anneanne" zaman={8.6} metin="“Ok” değil, “tamam”. Bir babaya yakışır mı?" />
				<Mesaj kim="Babam" zaman={10.6} metin="Tamam, anne. 😅" />
				<Mesaj kim="Anneanne" zaman={13.4} metin="Oku da adam ol, baban gibi eşek olma." />
				<Mesaj kim="Babam" zaman={18.6} saat="19:44" metin="Anne, bana eşek mi dediniz?" />
				<Mesaj kim="Annem" zaman={19.8} saat="19:44" metin="😳" sadeceEmoji />
				<Sistem zaman={20.8} metin="Babam ayrıldı" />
				<Mesaj kim="Ahmet" zaman={22.2} saat="19:45" metin="Anneanne, virgül! 😅" />
			</div>
			<Baslik
				grup="Aile (Ciddi)"
				uyeler="Anneanne, Annem, Babam, Sen"
				uyelerSonra={{zaman: 20.8, metin: 'Anneanne, Annem, Sen'}}
				yaziyor={[
					{kim: 'Annem', bas: 2.2, bit: 3.0},
					{kim: 'Babam', bas: 4.2, bit: 4.8},
					{kim: 'Anneanne', bas: 7.0, bit: 8.6},
					{kim: 'Babam', bas: 9.8, bit: 10.6},
					{kim: 'Anneanne', bas: 11.6, bit: 13.4},
					{kim: 'Babam', bas: 16.6, bit: 17.3},
					{kim: 'Babam', bas: 17.8, bit: 18.6},
					{kim: 'Annem', bas: 19.2, bit: 19.8},
				]}
			/>
			<GirisCubugu
				yazilar={[
					{metin: 'Karnemi aldım. Türkçe 5! 🎉', bas: 0.4, bit: 1.5},
					{metin: 'Anneanne, virgül! 😅', bas: 21.2, bit: 22.2},
				]}
			/>
		</Kamera>
	);
};
