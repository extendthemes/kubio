import { style as commonButtonStyle } from './buttons';
import _ from 'lodash';
import { ElementsEnum } from '../../../../button/elements';
import { getButtonDefaultGenerator } from './button1';
import { __ } from '@wordpress/i18n';

const background = {
	color: 'transparent',
};

const borderCommon = {
	color: 'white',
	style: 'solid',
	width: { value: 2, unit: 'px' },
};

const border = {
	top: borderCommon,
	right: borderCommon,
	bottom: borderCommon,
	left: borderCommon,
};

const borderHover = {
	top: {
		color: 'rgba(255, 255, 255, 1)',
	},
	right: {
		color: 'rgba(255, 255, 255, 1)',
	},
	bottom: {
		color: 'rgba(255, 255, 255, 1)',
	},
	left: {
		color: 'rgba(255, 255, 255, 1)',
	},
};
const backgroundHover = {
	color: 'rgba(255, 255, 255, 0.25)',
};

const style = {
	background,
	border,
	states: {
		hover: {
			border: borderHover,
			background: backgroundHover,
		},
	},
};

const attributes = {
	text: __( 'Action button 2', 'kubio' ),
};

const mergedStyle = _.merge( {}, commonButtonStyle, style );

const newData = {
	attributes,
	style: {
		descendants: {
			[ ElementsEnum.LINK ]: mergedStyle,
		},
	},
};

const getButtonDefault = getButtonDefaultGenerator( newData );
export { getButtonDefault };
