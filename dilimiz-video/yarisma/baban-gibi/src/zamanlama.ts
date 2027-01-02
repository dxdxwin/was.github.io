// Videonun bütün sahne süreleri burada (saniye). Bir sahneyi uzatıp kısaltmak için sadece bu sayıları değiştir.
export const FPS = 60;
export const GECIS = 33; // sahneler arası yumuşak geçiş (kare, 0,55 sn)

export const SAHNE = {
	kanca: 3.7,
	grup: 29.9,
	ders: 23.6,
	internet: 22.8,
	test: 19.6,
	baris: 14.5,
	cumle: 9,
	kaynakca: 8,
} as const;

export type SahneAdi = keyof typeof SAHNE;
const SIRA = Object.keys(SAHNE) as SahneAdi[];

export const kare = (s: number) => Math.round(s * FPS);

// Bir sahnenin videodaki başlangıç karesi (geçiş örtüşmeleri düşülerek)
export const baslangic = (ad: SahneAdi) => {
	let f = 0;
	for (const s of SIRA) {
		if (s === ad) return f;
		f += kare(SAHNE[s]) - GECIS;
	}
	return f;
};

export const TOPLAM = SIRA.reduce((t, s) => t + kare(SAHNE[s]), 0) - GECIS * (SIRA.length - 1);
