import _ from 'lodash';
import {
	SectionElementsEnum,
	elementsByName as sectionElementsByName,
} from '../section/elements';

const elementsByName = _.merge( {}, sectionElementsByName, {
	[ SectionElementsEnum.OUTER ]: {
		supports: {
			filters: {
				// the hero's background: every type and the overlay
				background: {
					types: [
						'none',
						'image',
						'gradient',
						'video',
						'slideshow',
					],
					showOverlayOptions: true,
					showLayers: true,
				},
			},
		},
	},
} );

export { SectionElementsEnum, elementsByName };
