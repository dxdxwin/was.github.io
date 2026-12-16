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

export const RENK = {
	zemin: '#0E1626',
	zemin2: '#16223A',
	gelen: '#1E2A42',
	giden: '#FFC229',
	gidenYazi: '#111A2D',
	yazi: '#F2F5FA',
	soluk: '#8C9AB3',
	kirmizi: '#E9272C',
	yesil: '#13C49A',
	altin: '#FFC229',
} as const;

// Kim hangi renkte görünür
export const KISI = {
	Anneanne: {renk: '#C9A0FF', avatar: '👵'},
	Anne: {renk: '#FF8FB1', avatar: '👩'},
	Babam: {renk: '#6FB7FF', avatar: '👨'},
	Ahmet: {renk: '#FFC229', avatar: '🧑'},
} as const;

export type Kisi = keyof typeof KISI;
