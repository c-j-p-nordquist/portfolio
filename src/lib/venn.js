// Orthographic projection of lit wireframe globes. The diagram, the closing band on
// the home page and the social image all draw from here.
export const radius = 130;
export const spheres = [
	{ name: 'Infrastructure', x: 300, y: 170, angle: Math.PI - 0.3 },
	{ name: 'Security', x: 207, y: 321, angle: 0.6 },
	{ name: 'Networking', x: 393, y: 321, angle: -0.85 }
];

const { PI, sin, cos, max, min, hypot } = Math;
const TILT = 0.42;
const SHADES = 10;
// Up, left and towards the viewer (y points down, z out of the screen).
const LIGHT = [-0.5, -0.62, 0.604];

// Latitude and longitude lines on a unit sphere, as polylines of [x, y, z].
export function wireframe(meridians = 28, parallels = 15, steps = 72) {
	const lines = [];
	for (let i = 0; i < meridians; i++) {
		const a = (i * 2 * PI) / meridians;
		// Every other meridian stops short of the pole so the lines don't clot there.
		const inset = i % 2 ? PI / parallels : 0;
		const span = PI - 2 * inset;
		lines.push(
			Array.from({ length: steps / 2 + 1 }, (_, j) => {
				const t = inset + (j * span * 2) / steps;
				return [cos(a) * sin(t), cos(t), sin(a) * sin(t)];
			})
		);
	}
	for (let i = 1; i < parallels; i++) {
		const a = (i * PI) / parallels;
		lines.push(
			Array.from({ length: steps + 1 }, (_, j) => {
				const t = (j * 2 * PI) / steps;
				return [sin(a) * cos(t), cos(a), sin(a) * sin(t)];
			})
		);
	}
	return lines;
}

// `color` is a six-digit hex value. On a light ground the shaded side carries the ink;
// on a dark ground (`glow`) the lit side does.
export function drawGlobe(
	ctx,
	lines,
	{ x, y, r = radius, angle = 0, turn = 0, pitch = 0, color, glow = false, alpha = 1 }
) {
	const [ct, st] = [cos(turn), sin(turn)];
	const [cp, sp] = [cos(TILT + pitch), sin(TILT + pitch)];
	const [ca, sa] = [cos(angle), sin(angle)];
	const shades = Array.from({ length: SHADES + 1 }, () => []);

	for (const line of lines) {
		let px, py, last;
		for (const [ux, uy, uz] of line) {
			const x1 = ux * ct + uz * st;
			const z1 = uz * ct - ux * st;
			const y2 = uy * cp - z1 * sp;
			const z = uy * sp + z1 * cp;
			const qx = x1 * ca - y2 * sa;
			const qy = x1 * sa + y2 * ca;
			if (px !== undefined) {
				let shade = SHADES; // the far side
				if (z >= 0) {
					const lit = max(0, qx * LIGHT[0] + qy * LIGHT[1] + z * LIGHT[2]);
					shade = min(SHADES - 1, Math.floor((glow ? lit : 1 - lit) * SHADES));
				}
				const points = shades[shade];
				if (last !== shade) points.push(null, px, py);
				points.push(qx, qy);
				last = shade;
			}
			px = qx;
			py = qy;
		}
	}

	ctx.save();
	ctx.translate(x, y);
	ctx.strokeStyle = color;

	const body = ctx.createRadialGradient(LIGHT[0] * r * 0.7, LIGHT[1] * r * 0.7, 0, 0, 0, r);
	body.addColorStop(0, color + (glow ? '3d' : '00'));
	body.addColorStop(1, color + (glow ? '05' : '2b'));
	ctx.globalAlpha = alpha;
	ctx.fillStyle = body;
	ctx.beginPath();
	ctx.arc(0, 0, r, 0, 2 * PI);
	ctx.fill();

	const faintest = glow ? 0.36 : 0.2;
	shades.forEach((points, shade) => {
		const back = shade === SHADES;
		ctx.globalAlpha = alpha * (back ? 0.09 : faintest + ((1 - faintest) * shade) / (SHADES - 1));
		ctx.lineWidth = back ? 0.7 : 0.8 + (0.45 * shade) / (SHADES - 1);
		ctx.beginPath();
		for (let i = 0; i < points.length;) {
			if (points[i] === null) {
				ctx.moveTo(points[i + 1] * r, points[i + 2] * r);
				i += 3;
			} else {
				ctx.lineTo(points[i] * r, points[i + 1] * r);
				i += 2;
			}
		}
		ctx.stroke();
	});

	ctx.globalAlpha = alpha * 0.85;
	ctx.lineWidth = 1.3;
	ctx.beginPath();
	ctx.arc(0, 0, r, 0, 2 * PI);
	ctx.stroke();
	ctx.restore();
}

// Sizes the backing store to the element and maps drawing units to it.
export function prepare(canvas, unitsWide, unitsHigh) {
	const ctx = canvas.getContext('2d');
	const width = Math.round(canvas.clientWidth * min(devicePixelRatio, 2));
	if (!ctx || !width) return null;
	const height = Math.round((width * unitsHigh) / unitsWide);
	if (canvas.width !== width || canvas.height !== height) {
		canvas.width = width;
		canvas.height = height;
	}
	ctx.setTransform(width / unitsWide, 0, 0, height / unitsHigh, 0, 0);
	ctx.clearRect(0, 0, unitsWide, unitsHigh);
	return ctx;
}

export function drawVenn(canvas, lines, active = [], turn = 0, pitch = 0) {
	const ctx = prepare(canvas, 600, 470);
	if (!ctx) return;
	const color = getComputedStyle(canvas).getPropertyValue('--blue').trim();
	const glow = document.documentElement.dataset.theme === 'dark';
	spheres.forEach(({ x, y, angle }, i) => {
		drawGlobe(ctx, lines, {
			x,
			y,
			angle,
			// Infrastructure is drawn upside down, so it turns the other way to match.
			turn: i === 0 ? -turn : turn,
			pitch: i === 0 ? -pitch : pitch,
			color,
			glow,
			alpha: !active.length || active.includes(i) ? 1 : 0.24
		});
	});
	if (active.length) {
		ctx.save();
		for (const i of active) {
			ctx.beginPath();
			ctx.arc(spheres[i].x, spheres[i].y, radius, 0, 2 * PI);
			ctx.clip();
		}
		ctx.globalAlpha = 0.16;
		ctx.fillStyle = color;
		ctx.fillRect(0, 0, 600, 470);
		ctx.restore();
	}
}

// Eases a value towards a moving target, and stops asking for frames once it arrives.
export function follow(draw, { ease = 0.07 } = {}) {
	const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
	const now = { turn: 0, pitch: 0 };
	const target = { turn: 0, pitch: 0 };
	let frame;
	let previous;
	function step(time) {
		const k = reduced ? 1 : 1 - (1 - ease) ** (previous ? (time - previous) / 16.7 : 1);
		previous = time;
		const [turn, pitch] = [target.turn - now.turn, target.pitch - now.pitch];
		now.turn += turn * k;
		now.pitch += pitch * k;
		draw(now);
		if (k < 1 && hypot(turn, pitch) > 0.0008) frame = requestAnimationFrame(step);
		else frame = previous = undefined;
	}
	const redraw = () => (frame ??= requestAnimationFrame(step));
	return {
		now,
		reduced,
		redraw,
		aim(next) {
			Object.assign(target, next);
			redraw();
		},
		stop() {
			cancelAnimationFrame(frame);
			frame = undefined;
		}
	};
}
