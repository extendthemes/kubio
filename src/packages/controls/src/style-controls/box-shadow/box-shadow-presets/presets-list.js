const PRESETS = [
	//1
	[
		{
			color: 'rgba(0, 0, 0, 0.25)',
			blur: '15',
			spread: '2',
			x: '0',
			y: '11',
			inset: '',
		},
	],
	//2
	[
		{
			color: 'rgba(0, 0, 0, 0.25)',
			blur: '17',
			spread: '2',
			x: '0',
			y: '15',
			inset: '',
		},
	],
	//3
	[
		{
			color: 'rgba(0, 0, 0, 0.2)',
			blur: '2',
			spread: '0',
			x: '0',
			y: '1',
			inset: '',
		},
	],
	//4
	[
		{
			color: 'rgba(0, 0, 0, 0.16)',
			blur: '6',
			spread: '0',
			x: '0',
			y: '3',
			inset: '',
		},
	],
	//5
	[
		{
			color: 'rgba(0, 0, 0, 0.16)',
			blur: '20',
			spread: '0',
			x: '0',
			y: '10',
			inset: '',
		},
	],
	//6
	[
		{
			color: 'rgba(0, 0, 0, 0.16)',
			blur: '28',
			spread: '0',
			x: '0',
			y: '14',
			inset: '',
		},
	],
	//7
	[
		{
			color: 'rgba(0, 0, 0, 0.16)',
			blur: '38',
			spread: '0',
			x: '0',
			y: '19',
			inset: '',
		},
	],
	//8
	[
		{
			color: 'rgba(0, 0, 0, 0.2)',
			blur: '71',
			spread: '-10',
			x: '0',
			y: '19',
			inset: '',
		},
	],
	//9
	[
		{
			color: 'rgba(23, 37, 42, 0.2)',
			blur: '2',
			spread: '-1',
			x: '0',
			y: '-4',
			inset: 'inset',
		},
	],
	//10
	[
		{
			color: 'rgba(23, 37, 42, 0.2)',
			blur: '20',
			spread: '4',
			x: '0',
			y: '8',
			inset: 'inset',
		},
	],
	// Shadows of several layers, as the new content draws them (the Cobalt sections; the owner, 12 November 2026:
	// "poti sa pui preseturi si cu multiple items, care se regasesc prin continut ?"): their values the sections' own,
	// so a block drawn with one shows its preset picked; a preset of several layers keeps its own colours
	//11 a card: a hairline and a soft fall (81 sections)
	[
		layer( 0, 1, 2, 0, 'rgba(var(--kubio-color-6),0.04)' ),
		layer( 0, 8, 24, 0, 'rgba(var(--kubio-color-6),0.05)' ),
	],
	//12 a card raised (its hover; 58 sections)
	[
		layer( 0, 4, 12, 0, 'rgba(var(--kubio-color-6),0.08)' ),
		layer( 0, 16, 40, 0, 'rgba(var(--kubio-color-6),0.08)' ),
	],
	//13 a card on a dark band
	[
		layer( 0, 1, 2, 0, 'rgba(0,0,0,0.4)' ),
		layer( 0, 8, 24, 0, 'rgba(0,0,0,0.6)' ),
	],
	//14 a card raised on a dark band
	[
		layer( 0, 4, 12, 0, 'rgba(0,0,0,0.5)' ),
		layer( 0, 16, 40, 0, 'rgba(0,0,0,0.7)' ),
	],
	//15 lifted: a hairline and a long, tight fall
	[
		layer( 0, 1, 2, 0, 'rgba(26,26,26,0.039)' ),
		layer( 0, 36, 64, -28, 'rgba(var(--kubio-color-6),0.278)' ),
	],
	//16 a glow of the first colour over a fall
	[
		layer( 0, 0, 90, 0, 'rgba(var(--kubio-color-1),0.4)' ),
		layer( 0, 30, 60, -20, 'rgba(var(--kubio-color-6),0.502)' ),
	],
	//17 a button of the first colour: a light top edge and a glow under it
	[
		layer( 0, 1, 0, 0, 'rgba(255,255,255,0.298)', 'inset' ),
		layer( 0, 12, 24, -8, 'rgba(var(--kubio-color-1),0.6)' ),
	],
	//18 pressed in: a dark edge inside, a short fall
	[
		layer( 0, -2, 0, 0, 'rgba(17,17,17,0.059)', 'inset' ),
		layer( 0, 2, 4, 0, 'rgba(13,13,26,0.078)' ),
	],
];

function layer( x, y, blur, spread, color, inset = '' ) {
	return {
		color,
		blur: String( blur ),
		spread: String( spread ),
		x: String( x ),
		y: String( y ),
		inset,
	};
}

export { PRESETS };
