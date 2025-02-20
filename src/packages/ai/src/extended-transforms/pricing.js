import { set } from 'lodash';

export const pricingTransform = {
	blocks: [ 'kubio/pricing' ],
	elements: [ 'price' ],
	transform: ( { block: [ , attributes ], path, addColumnElement } ) => {
		addColumnElement( {
			name: 'price',
			path,
			on_sale: attributes.sale,
		} );
	},

	setter: async ( sectionTemplate, elementContent, elementStructure ) => {
		const {
			currentPrice: maybeCurrentPrice = 100,
			originalPrice: maybeOriginalPrice = null,
		} = elementContent || {};

		const currentPrice = parseInt( maybeCurrentPrice ) || 100;
		const originalPrice = maybeOriginalPrice || currentPrice;

		set(
			sectionTemplate,
			[ ...elementStructure.path, 1, 'currentPrice' ],
			currentPrice
		);
		set(
			sectionTemplate,
			[ ...elementStructure.path, 1, 'originalPrice' ],
			originalPrice
		);
	},
};
