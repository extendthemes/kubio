import { composeBlockWithStyle } from '@kubio/core';
import NamesOfBlocks from '../../blocks-list';
import { variationsFilter as accordionVariationsFilter } from '../accordion-menu/variations-filter';

const variationsFilter = ( variation, asTemplate = false ) => ( {
	...variation,
	innerBlocks: variation?.innerBlocks?.length
		? variation.innerBlocks
		: [
				composeBlockWithStyle(
					NamesOfBlocks.ROW,
					{},
					[
						composeBlockWithStyle(
							NamesOfBlocks.COLUMN,
							{
								_style: {
									descendants: {
										container: {
											columnWidth: {
												type: 'flexgrow',
											},
										},
									},
								},
							},
							[
								composeBlockWithStyle(
									NamesOfBlocks.LOGO,
									{},
									[],
									asTemplate
								),
							],
							asTemplate
						),
					],
					asTemplate
				),

				composeBlockWithStyle(
					NamesOfBlocks.ACCORDION_MENU,
					{
						style: {
							descendants: {
								'main-menu-a': {
									typography: {
										color: 'rgba(var(--kubio-color-5),1)',
									},
									states: {
										hover: {
											typography: {
												color: 'rgba(var(--kubio-color-1),1)',
											},
										},
										menuButtonActive: {
											typography: {
												color: 'rgba(var(--kubio-color-1),1)',
											},
										},
									},
								},
							},
						},
					},
					accordionVariationsFilter( null, asTemplate )?.innerBlocks,
					asTemplate
				),

				composeBlockWithStyle(
					NamesOfBlocks.ROW,
					{},
					[
						composeBlockWithStyle(
							NamesOfBlocks.COLUMN,
							{},
							[
								composeBlockWithStyle(
									NamesOfBlocks.COPYRIGHT,
									{},
									[],
									asTemplate
								),
							],
							asTemplate
						),
					],
					asTemplate
				),
		  ],
} );

export { variationsFilter };
