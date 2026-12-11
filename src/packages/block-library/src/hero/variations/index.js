import { __ } from '@wordpress/i18n';
import { transformBlockToTemplate } from '@kubio/utils';

import { textOnly, frontPageTextOnly } from './textOnly';
import { mediaOnRight, frontPageMediaOnRight } from './mediaOnRight';
import { mediaOnLeft, frontPageMediaOnLeft } from './mediaOnLeft';

let Variations = [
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
];


export { Variations as HeroVariations };
