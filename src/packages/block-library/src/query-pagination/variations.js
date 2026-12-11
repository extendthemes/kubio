import { __ } from '@wordpress/i18n';
import { ButtonsAndNumbers, ButtonsOnly } from './icons';

const prevButtonDesign = {
	text: __( 'Previous', 'kubio' ),
	icon: { name: 'font-awesome/angle-left' },
	action: 'prev',
	kubio: {
		props: {
			showIcon: true,
			iconPosition: 'before',
		},
		style: {
			descendants: {
				icon: {
					margin: {
						right: { value: 0, unit: 'px' },
						left: { value: 0, unit: 'px' },
					},
				},
			},
		},
	},
};

const nextButtonDesign = {
	text: __( 'Next', 'kubio' ),
	icon: { name: 'font-awesome/angle-right' },
	action: 'next',
	kubio: {
		props: { showIcon: true, iconPosition: 'after' },
		style: {
			descendants: {
				icon: {
					margin: { right: { value: 0, unit: 'px' } },
				},
			},
		},
	},
};

const variations = [
	{
		name: 'buttons-and-numbers',
		title: __( 'Buttons & Numbers', 'kubio' ),
		icon: ButtonsAndNumbers,
		attributes: {
			kubio: {
				props: {
					layout: {
						equalWidth: false,
						verticalAlign: 'center',
						horizontalAlign: 'center',
					},
				},
			},
		},
		innerBlocks: [
			[
				'kubio/column',
				{
					heroType: 'none',
					kubio: {
						_style: {
							descendants: {
								container: {
									columnWidth: { type: 'fitToContent' },
								},
							},
						},
						style: {
							descendants: { container: { textAlign: 'left' } },
						},
						props: {},
					},
				},
				[ [ 'kubio/pagination-nav-button', prevButtonDesign, [] ] ],
			],
			[
				'kubio/column',
				{
					heroType: 'none',
					kubio: {
						style: {
							descendants: { container: { textAlign: 'center' } },
						},
						_style: {
							descendants: {
								container: {
									columnWidth: { type: 'flexgrow' },
								},
							},
						},
						props: {},
					},
				},
				[ [ 'kubio/pagination-numbers', { action: 'prev' }, [] ] ],
			],
			[
				'kubio/column',
				{
					heroType: 'none',
					kubio: {
						_style: {
							descendants: {
								container: {
									columnWidth: { type: 'fitToContent' },
								},
							},
						},
						style: {
							descendants: { container: { textAlign: 'right' } },
						},
						props: {},
					},
				},
				[ [ 'kubio/pagination-nav-button', nextButtonDesign, [] ] ],
			],
		],
		scope: [ 'block' ],
	},
	{
		name: 'buttons-only',
		title: __( 'Buttons', 'kubio' ),
		icon: ButtonsOnly,
		attributes: {
			kubio: {
				props: {
					layout: {
						equalWidth: false,
						verticalAlign: 'center',
						horizontalAlign: 'center',
					},
				},
			},
		},
		innerBlocks: [
			[
				'kubio/column',
				{
					heroType: 'none',
					kubio: {
						_style: {
							descendants: {
								container: {
									columnWidth: { type: 'flexgrow' },
								},
							},
						},
						style: {
							descendants: { container: { textAlign: 'left' } },
						},
						props: {},
					},
				},
				[ [ 'kubio/pagination-nav-button', prevButtonDesign, [] ] ],
			],

			[
				'kubio/column',
				{
					heroType: 'none',
					kubio: {
						_style: {
							descendants: {
								container: {
									columnWidth: { type: 'flexgrow' },
								},
							},
						},
						style: {
							descendants: { container: { textAlign: 'right' } },
						},
						props: {},
					},
				},
				[ [ 'kubio/pagination-nav-button', nextButtonDesign, [] ] ],
			],
		],
		scope: [ 'block' ],
	},
];

export { variations };
