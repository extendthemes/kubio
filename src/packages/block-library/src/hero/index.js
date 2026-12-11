import edit from './edit';
import save from './save';
import _ from 'lodash';
import { elementsByName } from './elements';
import { template } from './default';
import metadata from './block.json';
import { extendBlockMeta } from '@kubio/colibri';
import { BlockIcons } from '@kubio/icons';
import { __ } from '@wordpress/i18n';
import sectionMetaData from '../section/block.json';
import { HeroVariations } from './variations';

const mergedMeta = _.merge( {}, sectionMetaData, metadata );

const settings = extendBlockMeta( mergedMeta, {
	// translators: the Hero block title: the large intro section at the top of a page ( big heading, text, call to action ), not a person or a character
	title: __( 'Hero', 'kubio' ),
	icon: BlockIcons.Hero,
	keywords: [],
	parent: [ 'kubio/header' ],
	apiVersion: 3,
	supports: {
		kubio: {
			elementsByName,
		},
		anchor: true,
		reusable: false,
		html: false,
		multiple: false,
	},
	edit,
	save,
	variations: HeroVariations,
	variationsFilter: ( variation ) => {
		const { attributes } = variation;

		if ( typeof attributes.kubio.style === 'undefined' ) {
			return _.set(
				variation,
				'attributes.kubio.style.descendants.outer.background.color',
				'rgba(var(--kubio-color-1-variant-1),1)'
			);
		}

		if ( variation?.isDefault ) {
			return {
				...variation,
				description: __(
					'If you’ve accidentally removed your hero, you can re-add a hero to your page with this block. The hero block has 5 available layouts.',
					'kubio'
				),
			};
		}

		return variation;
	},
	innerBlocksDisableInBetweenInserter: true,
} );

export { metadata, settings, template };
