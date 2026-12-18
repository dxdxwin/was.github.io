import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

// Inter yazı tipi projenin içinde (public/fonts). Türkçe harflerin hepsi var.
export const YAZI = 'Inter';
for (const w of ['400', '500', '600', '700', '800']) {
	loadFont({family: YAZI, url: staticFile(`fonts/Inter-${w}.ttf`), weight: w});
}

// El yazısı (anneannenin notu için geçici)
export const ELYAZISI = 'Caveat';
loadFont({family: ELYAZISI, url: staticFile('fonts/Caveat-700.ttf'), weight: '700'});

export const EMOJI = "'Noto Color Emoji'";

// Üç renk: mürekkep (zemin, %60), kâğıt (yazı, %30), kırmızı kalem (vurgu, %10).
// Kırmızı yalnızca virgülde ve yanlışta kullanılır.
export const MUREKKEP = '#191919';
export const KAGIT = '#EEEBE3';
export const KALEM = '#D62828';

export const RENK = {
	zemin: MUREKKEP,
	zemin2: MUREKKEP,
	gelen: MUREKKEP,
	giden: KAGIT,
	gidenYazi: MUREKKEP,
	yazi: KAGIT,
	soluk: 'rgba(238,235,227,0.6)',
	kirmizi: KALEM,
	yesil: KAGIT,
	altin: KAGIT,
} as const;

// Kim hangi renkte görünür
export const KISI = {
	Anneanne: {renk: '#C9A0FF', avatar: '👵'},
	Anne: {renk: '#FF8FB1', avatar: '👩'},
	Babam: {renk: '#6FB7FF', avatar: '👨'},
	Ahmet: {renk: '#FFC229', avatar: '🧑'},
} as const;

export type Kisi = keyof typeof KISI;
