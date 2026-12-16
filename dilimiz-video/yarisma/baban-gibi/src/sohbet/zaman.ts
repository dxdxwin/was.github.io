import {Easing, interpolate} from 'remotion';

export const sn = (s: number, fps: number) => Math.round(s * fps);

// 0→1 arası yumuşak giriş (yaylı, sekmesiz)
export const giris = (frame: number, bas: number, sure: number) =>
	interpolate(frame, [bas, bas + sure], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.bezier(0.16, 1, 0.3, 1),
	});

// Hafif sekmeli yay (balonların "pıt" diye gelmesi için)
export const yay = (frame: number, bas: number, sure: number) =>
	interpolate(frame, [bas, bas + sure], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.spring({damping: 12, stiffness: 180, mass: 0.6}),
	});
