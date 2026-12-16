// Videonun bütün sahne süreleri burada (saniye). Bir sahneyi uzatıp kısaltmak için sadece bu sayıları değiştir.
export const FPS = 30;
export const GECIS = 12; // sahneler arası yumuşak geçiş (kare)

export const SAHNE = {
	giris: 5.5,
	grup: 33,
	ders: 26,
	internet: 24,
	baris: 21,
	gercek: 6.5,
	cumle: 7,
	kapanis: 4,
	kaynakca: 6.5,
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
