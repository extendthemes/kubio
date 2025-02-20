import metadata from './block.json';
import { mergeNoArrays } from '@kubio/utils';
const ElementsEnum = metadata.supports.kubio.elementsEnum;
import { elementsByName as buttonElementsByName } from '../button/elements';

const elementsByName = mergeNoArrays( {}, buttonElementsByName, {
	[ ElementsEnum.SPACING ]: {
		internal: true,
	},
} );

export { ElementsEnum, elementsByName };
