import edit from './edit';
import save from './save';
import { elementsByName } from './elements';
import { template } from './default';
import metadata from './block.json';
import { extendBlockMeta } from '@kubio/colibri';
import { BlockIcons } from '@kubio/icons';
import { __ } from '@wordpress/i18n';
import sectionMetaData from '../section/block.json';
import _ from 'lodash';
import { variations } from './variations';
import { useQueryLayout } from './inspector/content/controls/query-layout-control';
import './filters';

const mergedMeta = _.merge( {}, sectionMetaData, metadata );

const settings = extendBlockMeta( mergedMeta, {
	title: __( 'Blog layout', 'kubio' ),
	icon: BlockIcons.BlogLayout,
	keywords: [],
	apiVersion: 2,
	supports: {
		kubio: {
			elementsByName,
		},
		anchor: true,
		reusable: false,
		html: false,
		multiple: false,
	},
	variations,
	edit,
	save,
} );

export { metadata, settings, template, useQueryLayout };
