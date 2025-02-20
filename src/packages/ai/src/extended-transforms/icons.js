import _, { set } from 'lodash';
import {
	fuzzySearchForIcon,
	getTheDefaultIcon,
	keywordsFilter,
} from '../filters/icon-find';
import {
	getFromGenerationSession,
	setInGenerationSession,
} from '../generation-session';
import { sectionTemplateBlockGetParents } from '../utils';
import { getNamesOfBlocks } from '@kubio/block-library';

const { VIDEO, DOWN_ARROW } = getNamesOfBlocks();

export const iconsTransform = {
	blocks: [ 'kubio/icon' ],
	elements: [ 'icon' ],
	transform: ( { block: [ , attributes ], path, addColumnElement } ) => {
		addColumnElement( {
			name: 'icon',
			currentIcon: attributes.name,
			path,
		} );
	},

	setter: async (
		sectionTemplate,
		elementContent,
		elementStructure,
		contexts
	) => {
		const parents = sectionTemplateBlockGetParents(
			sectionTemplate,
			elementStructure.path
		);

		if ( parents.includes( VIDEO ) || parents.includes( DOWN_ARROW ) ) {
			return;
		}

		const iconName = elementContent || '';
		const excludeCategories = [ 'hero', 'pricing', 'testimonials' ];
		const { sectionHash } = contexts;

		const previousIcons = getFromGenerationSession(
			'previousIcons',
			new Map()
		);

		const sectionIcons = previousIcons.get( sectionHash ) || [];

		const {
			// eslint-disable-next-line camelcase
			columnContext: { is_slider: isSlider = false },
			currentIcon = '',
		} = elementStructure || {};

		// disable it on sliders because there is a good chance we replace next/prev arrows
		if (
			! isSlider &&
			! excludeCategories.includes(
				_.get( sectionTemplate, '[1].kubioAI.meta.category' )
			)
		) {
			let iconNameFound = false;
			const icon = keywordsFilter( iconName );

			if ( icon.length ) {
				iconNameFound = fuzzySearchForIcon(
					icon,
					currentIcon,
					sectionIcons
				);
			} else {
				iconNameFound = getTheDefaultIcon( currentIcon, sectionIcons );
			}

			set(
				sectionTemplate,
				[ ...elementStructure.path, 1, 'name' ],
				iconNameFound
			);

			sectionIcons.push( iconNameFound );
			previousIcons.set( sectionHash, sectionIcons );
			setInGenerationSession( 'previousIcons', previousIcons );
		}
	},
};
