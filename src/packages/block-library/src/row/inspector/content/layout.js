import {
	ToggleControl,
	ToggleControlWithPath,
	ToggleGroupWithPath,
	UIUtils,
	KubioPanelBody,
} from '@kubio/controls';
import { __ } from '@wordpress/i18n';

import { silentDispatch, withComputedData } from '@kubio/core';
import { compose } from '@wordpress/compose';
import { ColumnElementsEnum } from '../../../column/elements';
import { getConvertedColumnWidthByMedia } from '../../../column/utils';

const LayoutSection_ = ( {
	computed,
	onlyEqualWidth = false,
	supportsEqualHeightColumns = true,
	afterLayoutAndSpacing,
} ) => {
	return (
		// translators: layout as the arrangement of the content: the layout options of a block, and the category of structural blocks ( sections, rows, columns )
		<KubioPanelBody title={ __( 'Layout', 'kubio' ) }>
			{ ! onlyEqualWidth && (
				<ToggleControl
					label={ __( 'Equal width columns', 'kubio' ) }
					{ ...computed?.equalWidth }
				/>
			) }

			{ ( computed?.equalWidth.value || onlyEqualWidth ) && (
				<ToggleGroupWithPath
					options={ UIUtils.itemsPerRowOptions }
					label={ __( 'Columns per row', 'kubio' ) }
					type="prop"
					path="layout.itemsPerRow"
					media={ 'current' }
				/>
			) }

			{ supportsEqualHeightColumns && (
				<ToggleControlWithPath
					label={ __( 'Equal height columns', 'kubio' ) }
					type="prop"
					media={ 'current' }
					path="layout.equalHeight"
				/>
			) }
			{ afterLayoutAndSpacing }
		</KubioPanelBody>
	);
};

const LayoutSection = compose( [
	withComputedData( ( dataHelper ) => {
		return {
			equalWidth: {
				value: dataHelper.getProp( 'layout.equalWidth' ),
				onChange: ( newValue ) => {
					const newWidths = getConvertedColumnWidthByMedia(
						dataHelper.getPropByMedia( 'layout' ),
						newValue
					);
					dataHelper.group( async () => {
						dataHelper
							.withChildren()
							.forEach( ( childDataHelper ) => {
								Object.keys( newWidths ).forEach( ( media ) => {
									const newWidth = newWidths[ media ];
									silentDispatch( () => {
										childDataHelper.setLocalStyle(
											'columnWidth',
											newWidth,
											{
												styledComponent:
													ColumnElementsEnum.CONTAINER,
												media,
												skipSharedStyle: true,
											}
										);
									}, true );
								} );
							} );

						dataHelper.setProp( 'layout.equalWidth', newValue );
					}, true );
				},
			},
		};
	} ),
] )( LayoutSection_ );
export { LayoutSection };
