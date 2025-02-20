import NamesOfBlocks from '../blocks-list';
import edit from './edit';
import save from './save';
import { elementsByName } from './elements';
import { template } from './config';
import metadata from './block.json';
import { variationsFilter } from './variations-filter';
import { extendBlockMeta } from '@kubio/colibri';
import { BlockIcons } from '@kubio/icons';
import { __, sprintf } from '@wordpress/i18n';
import { refreshBlockStyleRefs } from '@kubio/utils';
import { get, set } from 'lodash';
import './filters';
import './right-click-menu-items';

const settings = extendBlockMeta( metadata, {
	title: __( 'Section', 'kubio' ),
	icon: BlockIcons.Section,
	parent: [
		'core/post-content',
		'core/template-part',
		NamesOfBlocks.HEADER,
		NamesOfBlocks.FOOTER,
	],
	keywords: [ __( 'Section', 'kubio' ) ],
	apiVersion: 2,
	supports: {
		kubio: {
			elementsByName,
		},
		reusable: false,
		html: false,
	},
	edit,
	save,
	variationsFilter,
	// this is a custom mapper for duplication blocks inside Kubio editor - it will have no impact inside the Gutenberg editor
	kubioDuplicateMapper: ( nextBlock ) => {
		const blockNext = refreshBlockStyleRefs( nextBlock );

		const sectionName = get( nextBlock, 'attributes.attrs.name', null );
		const sectionAnchor = get( nextBlock, 'attributes.anchor', null );

		if ( sectionName ) {
			set(
				blockNext,
				'attributes.attrs.name',
				// translators: %s - the name of a section
				sprintf( __( '%s Duplicate', 'kubio' ), sectionName )
			);
		}

		if ( sectionAnchor ) {
			set(
				blockNext,
				'attributes.anchor',
				`${ sectionAnchor }-duplicate`
			);
		}

		return blockNext;
	},
	innerBlocksDisableInBetweenInserter: true,
} );

export { metadata, settings, template };
