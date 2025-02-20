import _ from 'lodash';
import {
	SectionElementsEnum,
	elementsByName as sectionElementsByName,
} from '../section/elements';

const elementsByName = _.merge( {}, sectionElementsByName, {
	[ SectionElementsEnum.OUTER ]: {
		supports: {
			filters: {
				background: {
					showOverlayOptionsOnFree: true,
					freeTypes: [
						'none',
						'image',
						'gradient',
						'video',
						'slideshow',
					],
				},
			},
		},
	},
} );

export { SectionElementsEnum, elementsByName };
