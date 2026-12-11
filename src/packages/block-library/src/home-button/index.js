import { extendBlockMeta } from '@kubio/colibri';
import { BlockIcons } from '@kubio/icons';
import { __ } from '@wordpress/i18n';
import { onBlockVariationRegistered } from '@kubio/core';
import NamesOfBlocks from '../blocks-list';

import { elementsByName } from './elements';
import edit from './edit';
import { metadata } from './metadata';
import { RichText } from '@wordpress/block-editor';

const settings = extendBlockMeta( metadata, {
	title: __( 'Home Button', 'kubio' ),
	// translators: search keyword for the Home button block: "home" as the front page of the site, not a house
	keywords: [ __( 'home', 'kubio' ) ],
	icon: BlockIcons.HomeButton,
	apiVersion: 3,
	supports: {
		kubio: {
			elementsByName,
		},
		reusable: false,
		html: false,
	},
	edit,
	save: ( { attributes } ) => <RichText.Content value={ attributes.text } />,
} );

export { metadata, settings };

// use the button default variation to create one for the home button
onBlockVariationRegistered(
	NamesOfBlocks.BUTTON,
	( variation, addRefreshedBLockVariation ) => {
		if ( ! variation.isDefault ) {
			return false;
		}

		const { name, title } = settings;
		addRefreshedBLockVariation( name, {
			...variation,
			name,
			title,
			description: __(
				'Whenever the website visitors will click on this button, they’ll be taken to your homepage. Place it on all of your pages for better navigation.',
				'kubio'
			),
			attributes: {
				...variation.attributes,
				text: __( 'Go to Homepage!', 'kubio' ),
				icon: {
					name: 'font-awesome/arrow-right',
				},
				kubio: {
					...variation.attributes.kubio,
					props: {
						...variation.attributes.kubio.props,
						buttonSize: 'medium',
						showIcon: false,
						iconPosition: 'after',
						textAlign: 'center',
					},
				},
			},
		} );

		return true;
	}
);
