// Orthographic projection of a globe. Trace only the visible hemisphere so
// the intersections retain their detail without six overlapping grids.
export const radius = 130;
export const spheres = [
	{ name: 'Infrastructure', x: 300, y: 170, angle: Math.PI - 0.3 },
	{ name: 'Security', x: 207, y: 321, angle: 0.6 },
	{ name: 'Networking', x: 393, y: 321, angle: -0.85 }
];

export function wireframe() {
	const { PI, sin, cos } = Math;
	const tilt = 0.32;
	const path = new Path2D();
	function trace(point) {
		let visible = false;
		for (let i = 0; i <= 192; i++) {
			const [x, y, z] = point((i * PI) / 96);
			const v = y * cos(tilt) - z * sin(tilt);
			const front = y * sin(tilt) + z * cos(tilt) >= 0;
			if (front && visible) path.lineTo(radius * x, radius * v);
			else if (front) path.moveTo(radius * x, radius * v);
			visible = front;
		}
	}
	for (let i = 0; i < 32; i++) {
		const a = (i * PI) / 32;
		trace((t) => [cos(a) * cos(t), sin(t), sin(a) * cos(t)]);
		if (i) trace((t) => [sin(a) * cos(t), cos(a), sin(a) * sin(t)]);
	}
	return path;
}

export function drawVenn(canvas, grid, active = [], turn = 0) {
	const ctx = canvas.getContext('2d');
	const width = Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2));
	if (!ctx || !width) return;
	if (canvas.width !== width || canvas.height !== Math.round((width * 470) / 600)) {
		canvas.width = width;
		canvas.height = Math.round((width * 470) / 600);
	}
	ctx.setTransform(width / 600, 0, 0, canvas.height / 470, 0, 0);
	ctx.clearRect(0, 0, 600, 470);
	const blue = getComputedStyle(canvas).getPropertyValue('--blue');
	ctx.strokeStyle = ctx.fillStyle = blue;
	spheres.forEach(({ x, y, angle }, i) => {
		ctx.save();
		ctx.translate(x, y);
		ctx.rotate(angle + (i === 1 ? -turn : turn));
		ctx.globalAlpha = !active.length ? 0.86 : active.includes(i) ? 1 : 0.22;
		ctx.lineWidth = 0.95;
		ctx.stroke(grid);
		ctx.lineWidth = 1.5;
		ctx.beginPath();
		ctx.arc(0, 0, radius, 0, 2 * Math.PI);
		ctx.stroke();
		ctx.restore();
	});
	if (active.length) {
		ctx.save();
		for (const i of active) {
			ctx.beginPath();
			ctx.arc(spheres[i].x, spheres[i].y, radius, 0, 2 * Math.PI);
			ctx.clip();
		}
		ctx.globalAlpha = 0.14;
		ctx.fillRect(0, 0, 600, 470);
		ctx.restore();
	}
}
