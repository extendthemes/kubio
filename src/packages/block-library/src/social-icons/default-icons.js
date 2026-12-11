import { addFilter } from '@wordpress/hooks';
import { name as socialIconName } from './blocks/social-icon/block.json';

// the icons the cloud's default blocks still have, and the ones they get: X's logo for the old Twitter bird ( as the AI
// sections ), Instagram for Vimeo ( font-awesome has no square Instagram: its glyph is a rounded square already )
const ICON_SWAPS = {
	'font-awesome/twitter-square': 'font-awesome/square-x-twitter',
	'font-awesome/twitter': 'font-awesome/twitter-x',
	'font-awesome/vimeo-square': 'font-awesome/instagram',
	'font-awesome/vimeo': 'font-awesome/instagram',
	'socicon/twitter': 'font-awesome/twitter-x',
	'socicon/vimeo': 'socicon/instagram',
};

// a social icon with a swapped icon: a block ( { name, attributes, innerBlocks } ) or a template item
// ( [ name, attributes, innerBlocks ] )
const swapIcons = ( blocks ) => {
	if ( ! Array.isArray( blocks ) ) {
		return blocks;
	}

	return blocks.map( ( block ) => {
		if ( Array.isArray( block ) ) {
			const [ name, attributes, innerBlocks ] = block;
			const next = ICON_SWAPS[ attributes?.icon?.name ];
			return [
				name,
				name === socialIconName && next
					? {
							...attributes,
							icon: { ...attributes.icon, name: next },
					  }
					: attributes,
				swapIcons( innerBlocks ),
				...block.slice( 3 ),
			];
		}

		if ( ! block || typeof block !== 'object' ) {
			return block;
		}

		const next = ICON_SWAPS[ block.attributes?.icon?.name ];
		return {
			...block,
			attributes:
				block.name === socialIconName && next
					? {
							...block.attributes,
							icon: { ...block.attributes.icon, name: next },
					  }
					: block.attributes,
			innerBlocks: swapIcons( block.innerBlocks ),
		};
	} );
};

// the blocks' cloud defaults ( a new Social icons block, the navigation's top bar, any default holding social icons ):
// the current icons, the other variations ( presets, patterns ) keep their own
addFilter(
	'kubio.register-variation',
	'kubio/social-icons/default-icons',
	( variation ) =>
		variation?.isDefault
			? { ...variation, innerBlocks: swapIcons( variation.innerBlocks ) }
			: variation
);
