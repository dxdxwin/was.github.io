// Videonun bütün sahne süreleri burada (saniye). Bir sahneyi uzatıp kısaltmak için sadece bu sayıları değiştir.
export const FPS = 30;
export const GECIS = 12; // sahneler arası yumuşak geçiş (kare)

export const SAHNE = {
	kanca: 3.4,
	giris: 3.0,
	grup: 29.9,
	ders: 22,
	internet: 19.5,
	test: 16.5,
	baris: 14.5,
	cumle: 7.5,
	kapanis: 4,
	kaynakca: 6,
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
