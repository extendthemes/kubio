import { extendBlockMeta } from '@kubio/colibri';
import { BlockIcons } from '@kubio/icons';
import { __ } from '@wordpress/i18n';
import { merge } from 'lodash';
import { onBlockVariationRegistered } from '@kubio/core';
import NamesOfBlocks from '../blocks-list';
import { elementsByName } from './elements';
import edit from './edit';
import { metadata } from './metadata';
import { RichText } from '@wordpress/block-editor';

const settings = extendBlockMeta( metadata, {
	title: __( 'Read More Button', 'kubio' ),
	keywords: [ __( 'read more', 'kubio' ) ],
	icon: BlockIcons.ReadMore,
	apiVersion: 2,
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

// use the button default variation to create one for the read more button
onBlockVariationRegistered(
	NamesOfBlocks.BUTTON,
	( variation, addRefreshedBLockVariation ) => {
		if ( ! variation.isDefault ) {
			return false;
		}

		const { name, title } = settings;
		addRefreshedBLockVariation(
			name,
			merge( variation, {
				name,
				title,
				description: __(
					'Add a catchy “Read more” call to action to your blog articles on the blog listing page.',
					'kubio'
				),
				attributes: {
					text: __( 'Read more', 'kubio' ),
					icon: {
						name: 'font-awesome/arrow-right',
					},
					kubio: {
						style: {
							descendants: {
								icon: {
									margin: {
										left: {
											value: 10,
											unit: 'px',
										},
										right: {
											value: 0,
											unit: 'px',
										},
									},
								},
							},
						},
						props: {
							buttonSize: 'medium',
							showIcon: false,
							iconPosition: 'after',
						},
					},
				},
			} )
		);

		return true;
	}
);
