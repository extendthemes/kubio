import {
	CustomHeightControl,
	CustomWidthControl,
	HorizontalTextAlignControlWithPath,
	KubioPanelBody,
	ToggleGroup,
	UIUtils,
	VerticalAlignControlWithPath,
} from '@kubio/controls';
import { useDataHelperPathForStyle, withComputedData } from '@kubio/core';
import { columnWidth as columnWidthType } from '@kubio/style-manager';
import { compose } from '@wordpress/compose';
import { useMemo } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { ColumnElementsEnum } from '../../elements';
import { getConvertedColumnWidthByMedia } from '../../utils';
import { noop } from 'lodash';

const ColumnWidthTypes = columnWidthType.ColumnWidthTypes;

const dynamicWidthTypes = [
	ColumnWidthTypes.FLEX_GROW,
	ColumnWidthTypes.FIT_TO_CONTENT,
];

// the content vertical position, in the layout panel and the query loop item toolbar
export const ColumnVerticalAlignControl = () => (
	<VerticalAlignControlWithPath
		path="layout.verticalAlign"
		type="prop"
		media={ 'current' }
		label={ __( 'Content vertical position', 'kubio' ) }
	/>
);

const LayoutSection_ = ( { computed, onlyEqualWidth = false } ) => {
	return (
		<KubioPanelBody title={ __( 'Layout', 'kubio' ) }>
			{ ! onlyEqualWidth && (
				<CustomWidthControl
					{ ...computed?.widthProps }
					label={ __( 'Column width', 'kubio' ) }
				/>
			) }

			{ ( computed?.widthProps?.equalWidth || onlyEqualWidth ) && (
				<ToggleGroup
					options={ UIUtils.itemsPerRowOptions }
					label={ __( 'Columns per row', 'kubio' ) }
					{ ...computed?.row }
				/>
			) }

			<CustomHeightControl
				label={ __( 'Column height', 'kubio' ) }
				{ ...computed?.heightProps }
			/>

			<ColumnVerticalAlignControl />

			<HorizontalTextAlignControlWithPath
				path="textAlign"
				type="style"
				style={ ColumnElementsEnum.INNER }
				label={ __( 'Horizontal align', 'kubio' ) }
			/>
		</KubioPanelBody>
	);
};

const LayoutSection = compose( [
	withComputedData( ( dataHelper ) => {
		const rowDataHelper = dataHelper.withParent();

		const clientId = dataHelper.clientId;

		const columnWidth = useDataHelperPathForStyle(
			dataHelper,
			'columnWidth',
			{
				local: true,
				styledComponent: ColumnElementsEnum.CONTAINER,
			}
		);

		const widthProps = useMemo( () => {
			if ( ! rowDataHelper ) {
				return {
					equalWidth: false,
					onEqualWidthChange: noop,
				};
			}

			return {
				equalWidth: rowDataHelper.getProp( 'layout.equalWidth' ),
				onEqualWidthChange: ( hasEqualWidths, newType ) => {
					const newWidths = getConvertedColumnWidthByMedia(
						rowDataHelper.getPropByMedia( 'layout' ),
						hasEqualWidths
					);

					rowDataHelper.group( () => {
						rowDataHelper
							.withChildren()
							.forEach( ( childHelper ) => {
								Object.keys( newWidths ).forEach( ( media ) => {
									let newWidth = newWidths[ media ];

									const isCurrentBlock =
										childHelper.clientId === clientId;

									if ( isCurrentBlock && ! hasEqualWidths ) {
										// if new column width is not fixed leave only the width parameters
										if (
											dynamicWidthTypes.includes(
												newType
											)
										) {
											newWidth = { type: newType };
										}
									}
									childHelper.setLocalStyle(
										'columnWidth',
										newWidth,
										{
											styledComponent:
												ColumnElementsEnum.CONTAINER,
											media,
										}
									);
								} );
							} );

						rowDataHelper.setProp(
							'layout.equalWidth',
							hasEqualWidths
						);
					} );
				},
			};
		}, [ clientId, rowDataHelper ] );

		const heightProps = useDataHelperPathForStyle(
			dataHelper,
			'customHeight',
			{
				styledComponent: ColumnElementsEnum.INNER,
			},
			{}
		);

		const row = useMemo( () => {
			return rowDataHelper.usePropPath( 'layout.itemsPerRow', {
				media: 'current',
			} );
		}, [ rowDataHelper ] );

		return {
			row,
			heightProps,
			widthProps: {
				...columnWidth,
				...widthProps,
			},
		};
	} ),
] )( LayoutSection_ );

export { LayoutSection };
