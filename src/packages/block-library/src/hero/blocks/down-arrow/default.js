import _ from 'lodash';
import { __ } from '@wordpress/i18n';
import { composeBlockWithStyle, getBlockDefaultVariation } from '@kubio/core';
import NamesOfBlocks from '../../../blocks-list';
// eslint-disable-next-line import/no-extraneous-dependencies

// Block Generator
const getDefaultBlockGenerator = ( blockName, newData ) => () => {
	const { style, props, _props, _style, attributes } = newData;

	let blockVariation = getBlockDefaultVariation( blockName );
	if ( ! blockVariation ) {
		blockVariation = {
			blockName,
			attributes: {},
			innerBlocks: [],
		};
	}
	const { attributes: defaultAttributes, innerBlocks } = blockVariation;

	const newKubioData = {
		// styleRef: generateId(),
		style,
		props,
		_props,
		_style,
	};
	const newAttributes = {
		...attributes,
		kubio: newKubioData,
	};
	const mergedData = _.merge(
		{},
		{ attributes: defaultAttributes },
		{ attributes: newAttributes }
	);

	return composeBlockWithStyle( blockName, mergedData, innerBlocks );
};

// Default ICON style and data.
const attributesIcon = {
	name: 'font-awesome/angle-down',
};
const styleIcon = {
	descendants: {
		outer: {
			textAlign: 'center',
		},
		inner: {
			width: {
				value: 40,
				unit: 'px',
			},
			height: {
				value: 40,
				unit: 'px',
			},
			fill: '#FFFFFF',
		},
	},
};
const mergedStyleIcon = _.merge( {}, styleIcon );
const dataIcon = {
	attributes: attributesIcon,
	style: mergedStyleIcon,
};
let defaultIcon = getDefaultBlockGenerator( NamesOfBlocks.ICON, dataIcon );
defaultIcon = defaultIcon();

// Default BUTTON style and data.
const attributesButton = {
	// translators: the direction down ( vertical ): a flip box direction ( Up / Down / Left / Right ) and the default text of the Hero scroll-down arrow; not a verb
	text: __( 'Down', 'kubio' ),
};
const styleButton = {
	descendants: {
		link: {
			background: {
				color: 'rgba(var(--kubio-color-1),1)',
			},
			typography: {
				color: 'rgba(var(--kubio-color-5),1)',
				weight: '600',
				size: {
					value: '12',
					unit: 'px',
				},
				transform: 'uppercase',
				lineHeight: {
					value: '1',
					unit: '',
				},
				letterSpacing: {
					value: '1',
					unit: 'px',
				},
			},
			border: {
				top: {
					color: 'rgba(var(--kubio-color-1-variant-4),1)',
					width: {
						value: 2,
						unit: 'px',
					},
					style: 'solid',
					radius: {
						left: {
							value: 5,
							unit: 'px',
						},
						right: {
							value: 5,
							unit: 'px',
						},
					},
				},
				bottom: {
					color: 'rgba(var(--kubio-color-1-variant-4),1)',
					width: {
						value: 2,
						unit: 'px',
					},
					style: 'solid',
					radius: {
						right: {
							value: 5,
							unit: 'px',
						},
						left: {
							value: 5,
							unit: 'px',
						},
					},
				},
				left: {
					color: 'rgba(var(--kubio-color-1-variant-4),1)',
					width: {
						value: 2,
						unit: 'px',
					},
					style: 'solid',
				},
				right: {
					color: 'rgba(var(--kubio-color-1-variant-4),1)',
					width: {
						value: 2,
						unit: 'px',
					},
					style: 'solid',
				},
			},
			boxShadow: {
				enabled: false,
			},
			padding: {
				top: {
					unit: 'px',
					value: '12',
				},
				bottom: {
					unit: 'px',
					value: '12',
				},
				left: {
					unit: 'px',
					value: '24',
				},
				right: {
					unit: 'px',
					value: '24',
				},
			},
			states: {
				hover: {
					background: {
						color: 'rgba(var(--kubio-color-1-variant-4),1)',
					},
				},
			},
		},
		icon: {
			size: {
				unit: 'px',
				value: '12',
			},
		},
	},
};
const mergedStyleButton = _.merge( {}, styleButton );
const dataButton = {
	attributes: attributesButton,
	style: mergedStyleButton,
};
let defaultButton = getDefaultBlockGenerator(
	NamesOfBlocks.BUTTON,
	dataButton
);
defaultButton = defaultButton();

export { defaultIcon, defaultButton };
