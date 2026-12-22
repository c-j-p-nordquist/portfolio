// Strokes are in writing order on a 200 by 200 grid. Used by the article demo and the gallery card.
export const CHARACTERS = [
	{
		char: '山',
		pinyin: 'shān',
		jyutping: 'saan1',
		meaning: 'Mountain',
		strokes: ['M 100 38 L 100 152', 'M 48 92 L 48 154 L 152 154', 'M 152 86 L 152 162'],
		notes: [261.63, 329.63, 392.0], // C4, E4, G4
		drawing: [
			'M 24 156 L 72 74 L 104 122 L 136 56 L 178 156 Z',
			'M 56 102 L 72 74 L 86 96',
			'M 118 88 L 136 56 L 154 90'
		],
		accent: '#b3241b',
		words: [
			{ hanzi: '高山', reading: 'gāoshān · gou1 saan1', gloss: 'high mountain' },
			{ hanzi: '火山', reading: 'huǒshān · fo2 saan1', gloss: 'volcano' }
		],
		sentenceZh: '山上有高高的樹。',
		sentenceEn: 'Tall trees grow on the mountain.'
	},
	{
		char: '火',
		pinyin: 'huǒ',
		jyutping: 'fo2',
		meaning: 'Fire',
		strokes: [
			'M 56 76 L 74 102',
			'M 148 72 L 124 100',
			'M 100 36 C 100 96, 82 138, 42 166',
			'M 98 98 C 118 128, 138 150, 162 164'
		],
		notes: [293.66, 329.63, 392.0, 440.0], // D4, E4, G4, A4
		drawing: [
			'M 100 32 C 134 68, 156 102, 140 142 C 130 162, 70 162, 60 142 C 44 102, 66 68, 100 32 Z',
			'M 100 78 C 116 98, 122 118, 112 140 C 106 150, 94 150, 88 140 C 78 118, 84 98, 100 78 Z'
		],
		accent: '#c43e1c',
		words: [
			{ hanzi: '火花', reading: 'huǒhuā · fo2 faa1', gloss: 'spark' },
			{ hanzi: '火車', reading: 'huǒchē · fo2 ce1', gloss: 'train' }
		],
		sentenceZh: '小小火花亮晶晶。',
		sentenceEn: 'Tiny sparks shine brightly.'
	},
	{
		char: '木',
		pinyin: 'mù',
		jyutping: 'muk6',
		meaning: 'Tree / Wood',
		strokes: [
			'M 42 82 L 158 82',
			'M 100 34 L 100 168',
			'M 98 82 C 82 114, 62 138, 38 156',
			'M 102 82 C 118 114, 138 138, 162 156'
		],
		notes: [261.63, 293.66, 392.0, 523.25], // C4, D4, G4, C5
		drawing: [
			'M 100 84 L 100 164 M 84 164 L 116 164',
			'M 100 112 L 74 90 M 100 104 L 128 84',
			'M 100 34 C 64 34, 48 64, 64 90 C 48 106, 70 126, 100 120 C 130 126, 152 106, 136 90 C 152 64, 136 34, 100 34 Z'
		],
		accent: '#2b6e44',
		words: [
			{ hanzi: '樹木', reading: 'shùmù · syu6 muk6', gloss: 'trees' },
			{ hanzi: '木頭', reading: 'mùtou · muk6 tau4', gloss: 'wood / log' }
		],
		sentenceZh: '小鳥在木頭上唱歌。',
		sentenceEn: 'A little bird sings on the log.'
	}
];
