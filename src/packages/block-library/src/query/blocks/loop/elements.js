import {
	elementsByName as rowElementsByName,
	StylesEnum as rowStylesEnum,
} from '../../../row/elements';
import { mergeNoArrays } from '@kubio/utils';

import metadata from './block.json';
const loopStylesEnum = metadata.supports.kubio.elementsEnum;

const StylesEnum = mergeNoArrays( {}, rowStylesEnum, loopStylesEnum );

const loopElementsByName = {
	[ StylesEnum.CONTAINER ]: {
		supports: {
			filters: {
				background: {
					types: [ 'none', 'image', 'gradient' ],
				},
			},
		},
	},
	[ StylesEnum.NO_FOUND ]: {
		internal: true,
	},
};

const elementsByName = mergeNoArrays(
	{},
	rowElementsByName,
	loopElementsByName
);

export { elementsByName, StylesEnum };
