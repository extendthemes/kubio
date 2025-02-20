import { extendBlockMeta } from '@kubio/colibri';
import { WIDGET_BOX_ELEMENT, WIDGET_BOX_ELEMENT_NAME } from '../const';
import { kubioSupport } from './support.json';
import { StatesPresetsEnum } from '@kubio/style-manager';

const { elementsEnum } = kubioSupport;

const support = extendBlockMeta( kubioSupport, {
	elementsByName: {
		[ WIDGET_BOX_ELEMENT_NAME ]: WIDGET_BOX_ELEMENT, // this element setting should be share between all the widgets,
		[ elementsEnum.WIDGET_LINK ]: {
			internal: true,
			supports: {
				states: StatesPresetsEnum.BASIC,
			},
		},
		[ elementsEnum.WIDGET_TABLE_HEAD ]: {
			internal: true,
		},
		[ elementsEnum.WIDGET_TODAY ]: {
			internal: true,
			supports: {
				states: StatesPresetsEnum.BASIC,
			},
		},
	},
} );

export { support, elementsEnum };
