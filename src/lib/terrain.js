// Orthographic projection of a height field. Each row masks the rows behind it,
// so a ridge can hide the valley on its far side without a WebGL context.
function peaks(phase) {
	const offset = Math.sin(phase) * 0.24;
	return {
		west: [-0.55, 0.1 - offset],
		summit: [0.13 + offset, -0.3],
		east: [0.62, 0.18 + offset]
	};
}

function elevation(x, z, phase, hillsides) {
	const { exp, sin, cos } = Math;
	const peak = (a, b, w, d) => exp(-(((x - a) / w) ** 2 + ((z - b) / d) ** 2));
	const { west, summit, east } = hillsides;
	const hills =
		155 * peak(...summit, 0.46, 0.42) +
		83 * peak(...west, 0.34, 0.42) +
		58 * peak(...east, 0.29, 0.38) +
		50 * peak(0.12, 0.68, 0.47, 0.24);
	const ridges =
		1 +
		0.14 * sin(7 * x + 5 * z + phase) +
		0.09 * cos(11 * z - 5 * x) +
		0.06 * sin(16 * x - 4 * z + phase) * cos(8 * z) +
		0.035 * cos(24 * x + 13 * z) * sin(20 * z + phase);
	return hills * ridges + 4 * (sin(5 * x + phase) * cos(4 * z) + 1);
}

const project = (x, z) => [300 + 150 * x - 122 * z, 217 + 55 * x + 68 * z];

// Project the relays with the same height field as the wireframe.
export function terrainNodes(phase) {
	const hillsides = peaks(phase);
	return [[-0.86, 0.78], hillsides.west, hillsides.summit, [0.8, -0.08], [0.88, -0.8]].map(
		([x, z]) => {
			const [u, v] = project(x, z);
			return [u, v - elevation(x, z, phase, hillsides)];
		}
	);
}

export function drawTerrain(canvas, phase) {
	const ctx = canvas.getContext('2d');
	if (!ctx) return;
	const width = Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2));
	if (!width) return;
	canvas.width = width;
	canvas.height = Math.round((width * 360) / 600);
	ctx.scale(width / 600, width / 600);
	const style = getComputedStyle(canvas);
	const paper = style.getPropertyValue('--paper');
	const ink = style.getPropertyValue('--blue');
	ctx.strokeStyle = ink;
	ctx.lineJoin = 'round';

	function line(x1, y1, x2, y2) {
		ctx.beginPath();
		ctx.moveTo(x1, y1);
		ctx.lineTo(x2, y2);
		ctx.stroke();
	}

	// Reference marks and the plane underneath the wireframe.
	ctx.globalAlpha = 0.45;
	for (const x of [25, 575]) {
		for (const y of [42, 314]) {
			line(x - 5, y, x + 5, y);
			line(x, y - 5, x, y + 5);
		}
	}
	ctx.setLineDash([2, 4]);
	ctx.globalAlpha = 0.55;
	ctx.lineWidth = 0.8;
	for (const side of [-1, 1]) {
		line(...project(side, -1.12), ...project(side, 1.12));
		line(...project(-1.12, side), ...project(1.12, side));
	}
	ctx.setLineDash([]);

	const hillsides = peaks(phase);
	const steps = 68;
	let previous;
	for (let j = 0; j <= steps; j++) {
		const z = (2 * j) / steps - 1;
		const row = [];
		ctx.beginPath();
		for (let i = 0; i <= steps; i++) {
			const x = (2 * i) / steps - 1;
			const [u, v] = project(x, z);
			const point = [u, v - elevation(x, z, phase, hillsides)];
			row.push(point);
			ctx.lineTo(...point);
		}
		if (previous) {
			ctx.save();
			for (let i = steps; i >= 0; i--) ctx.lineTo(...previous[i]);
			ctx.globalAlpha = 1;
			ctx.fillStyle = paper;
			ctx.fill();
			ctx.restore();
		}
		ctx.beginPath();
		for (const p of row) ctx.lineTo(...p);
		ctx.globalAlpha = 0.96;
		ctx.lineWidth = 1.2;
		ctx.stroke();
		if (previous) {
			ctx.globalAlpha = 0.85;
			ctx.lineWidth = 0.78;
			ctx.beginPath();
			for (let i = 0; i <= steps; i++) {
				ctx.moveTo(...previous[i]);
				ctx.lineTo(...row[i]);
			}
			ctx.stroke();
		}
		previous = row;
	}
}
