import NamesOfBlocks from '../../../../blocks-list';
import { composeBlockWithStyle, getBlockDefaultVariation } from '@kubio/core';
import { style as commonButtonStyle } from './buttons';
import _ from 'lodash';
import { ElementsEnum } from '../../../../button/elements';
import { __ } from '@wordpress/i18n';

const style = {};

const mergedStyle = _.merge( {}, commonButtonStyle, style );

const attributes = {
	text: __( 'Action button 1', 'kubio' ),
};

const newData = {
	attributes,
	style: {
		descendants: {
			[ ElementsEnum.LINK ]: mergedStyle,
		},
	},
};

const getButtonDefaultGenerator = ( buttonData ) => {
	const getButtonDefault = () => {
		const buttonDefaultVariation =
			getBlockDefaultVariation( NamesOfBlocks.BUTTON ) || {};

		const { attributes: defaultAttributes = {}, innerBlocks = [] } =
			buttonDefaultVariation;

		const {
			style: buttonStyle,
			props,
			_props,
			_style,
			attributes: buttonAttributes,
		} = buttonData;

		const newKubioData = {
			// styleRef: generateId(),
			style: buttonStyle,
			props,
			_props,
			_style,
		};
		const newAttributes = {
			...buttonAttributes,
			kubio: newKubioData,
		};
		const mergedData = _.merge(
			{},
			{ attributes: defaultAttributes },
			{ attributes: newAttributes }
		);
		const button = composeBlockWithStyle(
			NamesOfBlocks.BUTTON,
			mergedData,
			innerBlocks
		);
		return button;
	};

	return getButtonDefault;
};

const getButtonDefault = getButtonDefaultGenerator( newData );

export { getButtonDefaultGenerator, getButtonDefault };
