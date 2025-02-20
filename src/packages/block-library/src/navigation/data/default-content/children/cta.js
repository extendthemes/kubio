import { composeBlockWithStyle, getBlockDefaultVariation } from '@kubio/core';
import { __ } from '@wordpress/i18n';
import NamesOfBlocks from '../../../../blocks-list';
import _ from 'lodash';

const ctaDefault = () => {
	const buttonDefaultVariation =
		getBlockDefaultVariation( NamesOfBlocks.BUTTON ) || {};

	const { attributes = {}, innerBlocks = [] } = buttonDefaultVariation;

	const newAttributes = _.merge(
		{
			text: __( 'Start Now!', 'kubio' ),
			kubio: {
				style: {
					descendants: {
						link: {
							margin: {
								left: {
									unit: 'px',
									value: 10,
								},
							},
						},
					},
				},
			},
		},
		attributes
	);
	const button = composeBlockWithStyle(
		NamesOfBlocks.BUTTON,
		{ attributes: newAttributes },
		innerBlocks,
		true
	);
	composeBlockWithStyle(
		NamesOfBlocks.BUTTON,
		attributes,
		innerBlocks,
		true
	);
	const buttonGroup = composeBlockWithStyle(
		NamesOfBlocks.BUTTON_GROUP,
		{},
		[ button ],
		true
	);
	return buttonGroup;
};
export { ctaDefault };
