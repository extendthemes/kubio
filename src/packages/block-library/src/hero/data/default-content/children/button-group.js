import { getButtonDefault as getButton1Default } from './button1';
import { getButtonDefault as getButton2Default } from './button2';
import NamesOfBlocks from '../../../../blocks-list';
import { composeBlockWithStyle, getBlockDefaultVariation } from '@kubio/core';

const getButtonGroupDefault = () => {
	const buttonGroupDefaultVariation =
		getBlockDefaultVariation( NamesOfBlocks.BUTTON_GROUP ) || {};

	const { attributes = {} } = buttonGroupDefaultVariation;

	const innerBlocks = [ getButton1Default(), getButton2Default() ];
	const buttonGroup = composeBlockWithStyle(
		NamesOfBlocks.BUTTON_GROUP,
		{ attributes },
		innerBlocks
	);
	return buttonGroup;
};
export { getButtonGroupDefault };
