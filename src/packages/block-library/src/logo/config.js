const layoutTypeMap = {
	image: {
		showImage: true,
		showAlternateImage: false,
		showText: false,
		direction: [ 'kubio-logo-direction-row' ],
	},
	text: {
		showImage: false,
		showAlternateImage: false,
		showText: true,
		direction: [ 'kubio-logo-direction-row' ],
	},
	imageBelow: {
		showImage: true,
		showAlternateImage: false,
		showText: true,
		direction: [ 'kubio-logo-direction-column-reverse' ],
	},
	imageAbove: {
		showImage: true,
		showAlternateImage: false,
		showText: true,
		direction: [ 'kubio-logo-direction-column' ],
	},
	imageRight: {
		showImage: true,
		showAlternateImage: false,
		showText: true,
		direction: [ 'kubio-logo-direction-row-reverse' ],
	},
	imageLeft: {
		showImage: true,
		showAlternateImage: false,
		showText: true,
		direction: [ 'kubio-logo-direction-row' ],
	},
};

export { layoutTypeMap };
