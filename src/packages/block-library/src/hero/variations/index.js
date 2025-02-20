import { __ } from '@wordpress/i18n';
import { transformBlockToTemplate } from '@kubio/utils';

import { textOnly, frontPageTextOnly } from './textOnly';
import { mediaOnRight, frontPageMediaOnRight } from './mediaOnRight';
import { mediaOnLeft, frontPageMediaOnLeft } from './mediaOnLeft';
import { mediaOnTop, frontPageMediaOnTop } from './mediaOnTop';
import { mediaOnBottom, frontPageMediaOnBottom } from './mediaOnBottom';

const Variations = [
	{
		name: 'textOnly',
		isDefault: false,
		title: __( 'Hero', 'kubio' ),
		innerBlocks: [ transformBlockToTemplate( textOnly ) ],
		scope: [],
	},
	{
		name: 'FPtextOnly',
		isDefault: false,
		title: __( 'Front page hero', 'kubio' ),
		innerBlocks: [ transformBlockToTemplate( frontPageTextOnly ) ],
		scope: [],
	},
	{
		name: 'textWithMediaOnRight',
		isDefault: false,
		title: __( 'Hero with media on right', 'kubio' ),
		innerBlocks: [ transformBlockToTemplate( mediaOnRight ) ],
		scope: [],
	},
	{
		name: 'FPtextWithMediaOnRight',
		isDefault: false,
		title: __( 'Front page hero with media on right', 'kubio' ),
		innerBlocks: [ transformBlockToTemplate( frontPageMediaOnRight ) ],
		scope: [],
	},
	{
		name: 'textWithMediaOnLeft',
		isDefault: false,
		title: __( 'Hero with media on the left side', 'kubio' ),
		innerBlocks: [ transformBlockToTemplate( mediaOnLeft ) ],
		scope: [],
	},
	{
		name: 'FPtextWithMediaOnLeft',
		isDefault: false,
		title: __( 'Front page hero with media on the left side', 'kubio' ),
		innerBlocks: [ transformBlockToTemplate( frontPageMediaOnLeft ) ],
		scope: [],
	},
	{
		name: 'textWithMediaAbove',
		isDefault: false,
		title: __( 'Hero media top', 'kubio' ),
		innerBlocks: [ transformBlockToTemplate( mediaOnTop ) ],
		scope: [],
	},
	{
		name: 'FPtextWithMediaAbove',
		isDefault: false,
		title: __( 'Hero media top', 'kubio' ),
		innerBlocks: [ transformBlockToTemplate( frontPageMediaOnTop ) ],
		scope: [],
	},
	{
		name: 'textWithMediaBelow',
		isDefault: false,
		title: __( 'Hero media bottom', 'kubio' ),
		description: __( 'Hero with media on the top side', 'kubio' ),
		innerBlocks: [ transformBlockToTemplate( mediaOnBottom ) ],
		scope: [],
	},
	{
		name: 'FPtextWithMediaBelow',
		isDefault: false,
		title: __( 'Front page hero media bottom', 'kubio' ),
		innerBlocks: [ transformBlockToTemplate( frontPageMediaOnBottom ) ],
		scope: [],
	},
];

export { Variations as HeroVariations };
