import { __ } from '@wordpress/i18n';
import _ from 'lodash';

const animationNameValues = {
	SLIDE_DOWN: 'slideDown',
	FADE: 'fade',
	NONE: 'none',
};

const animationNameItems = [
	{ label: __( 'None', 'kubio' ), value: animationNameValues.NONE },
	{
		label: __( 'Slide down', 'kubio' ),
		value: animationNameValues.SLIDE_DOWN,
	},
	{ label: __( 'fade', 'kubio' ), value: animationNameValues.FADE },
];

const animationsInOutByNames = {
	[ animationNameValues.SLIDE_DOWN ]: {
		IN: 'slideInDown',
		OUT: 'slideOutDownNavigation',
	},
	[ animationNameValues.FADE ]: {
		IN: 'fadeIn',
		OUT: 'fadeOut',
	},
	[ animationNameValues.NONE ]: {
		IN: 'h-global-transition-disable',
		OUT: 'h-global-transition-disable',
	},
};

const allAnimation = {
	IN: [],
	OUT: [],
};
_.each( animationsInOutByNames, ( inOutNames ) => {
	_.each( inOutNames, ( animationClasses, propertyName ) => {
		allAnimation[ propertyName ].push( animationClasses );
	} );
} );
const animationConfig = {
	items: animationNameItems,
	values: animationNameValues,
	inOutAnimations: {
		byName: animationsInOutByNames,
		allInAnimations: allAnimation.IN,
		allOutAnimations: allAnimation.OUT,
	},
};

const animationDurationUnits = [ { label: 's', value: 's' } ];
const animationDurationUnitsSettings = {
	s: {
		min: 0,
		max: 2,
		step: 0.1,
	},
};

const animationDuration = {
	units: animationDurationUnits,
	unitsSettings: animationDurationUnitsSettings,
};

export {
	allAnimation,
	animationConfig,
	animationDuration,
	animationDurationUnits,
	animationDurationUnitsSettings,
	animationNameItems,
	animationNameValues,
	animationsInOutByNames,
};
