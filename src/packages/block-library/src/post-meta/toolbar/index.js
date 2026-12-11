import { layoutIcon, styleBrushIcon } from '@kubio/icons';
import { __ } from '@wordpress/i18n';
import { compose } from '@wordpress/compose';
import {
	toolbarFactory,
	InputControlWithPath,
	RangeWithUnitWithPath,
	RangeWithUnitControl,
	TypographyControlPopupWithPath,
	SortableAccordion,
	ToggleControlWithPath,
	ToolbarAlignControl,
	ToolbarPopover,
	ToolbarRegion,
	ColorWithPath,
} from '@kubio/controls';
import { useInheritedTypographyValue } from '@kubio/global-data';
import { starFilled, starEmpty } from '@wordpress/icons';
import { withComputedData, WithDataPathTypes } from '@kubio/core';
import {
	useComputed,
	MetaItem,
} from '../inspector/content/metadata-properties';
import {
	iconOptions,
	commonOptions as textOptions,
	linkOptions,
	useComputed as useStyleComputed,
} from '../inspector/style/post-meta';

export const Toolbar = compose(
	toolbarFactory,
	withComputedData( useComputed ),
	withComputedData( useStyleComputed )
)( ( { dataHelper, hasSelection, computed } ) => {
	const {
		items,
		onToggleTarget,
		onMetaItemsSortEnd,
		defaultTextAlign,
		showIcons,
		spaceBetween,
		typography,
	} = computed;

	const { value: textAlign, onChange: onTextAlignChange } =
		dataHelper.useStylePath( 'justifyContent', {}, defaultTextAlign );

	return (
		<>
			<ToolbarRegion name="alignLayout">
				{ ! hasSelection && (
					<>
						<ToolbarPopover
							icon={ layoutIcon }
							label={ __( 'Layout', 'kubio' ) }
						>
							<SortableAccordion
								selectItem={ false }
								items={ items }
								allowDuplicate={ false }
								allowDelete={ false }
								onToggleTarget={ onToggleTarget }
								toggleTarget="check"
								onSortEnd={ onMetaItemsSortEnd }
								contentRendered={ ( item, index, isActive ) => (
									<MetaItem
										item={ item }
										index={ index }
										isActive={ isActive }
									/>
								) }
							/>

							<InputControlWithPath
								label={ __( 'Separator', 'kubio' ) }
								type={ WithDataPathTypes.ATTRIBUTE }
								path={ 'separator' }
							/>
						</ToolbarPopover>

						<ToolbarAlignControl
							value={ textAlign }
							onChange={ onTextAlignChange }
							alignType={ ToolbarAlignControl.TYPES.CONTAINER }
							flexValues
						/>
					</>
				) }
			</ToolbarRegion>
			<ToolbarRegion name="content">
				{ ! hasSelection && (
					<>
						<ToolbarPopover
							icon={ showIcons ? starFilled : starEmpty }
							label={ __( 'Icon', 'kubio' ) }
						>
							<ToggleControlWithPath
								type={ WithDataPathTypes.ATTRIBUTE }
								path={ 'showIcons' }
								label={ __( 'Show icons', 'kubio' ) }
							/>
							{ showIcons && (
								<>
									<RangeWithUnitWithPath
										label={ __( 'Icon size', 'kubio' ) }
										path={ [ 'width', 'height' ] }
										max={ 50 }
										{ ...iconOptions }
									/>

									<RangeWithUnitWithPath
										label={ __( 'Icon space', 'kubio' ) }
										path={ 'margin.right' }
										max={ 50 }
										{ ...iconOptions }
									/>
								</>
							) }
						</ToolbarPopover>
					</>
				) }
			</ToolbarRegion>
			<ToolbarRegion name="styling">
				{ ! hasSelection && (
					<>
						<ToolbarPopover
							icon={ styleBrushIcon }
							label={ __( 'Style', 'kubio' ) }
						>
							<ColorWithPath
								label={ __( 'Background color', 'kubio' ) }
								path={ 'background.color' }
								{ ...textOptions }
							/>
							<ColorWithPath
								label={ __( 'Link color', 'kubio' ) }
								path={ 'typography.color' }
								{ ...linkOptions }
								defaultValue={ useInheritedTypographyValue(
									'a',
									'color'
								) }
							/>
							<ColorWithPath
								label={ __( 'Link hover color', 'kubio' ) }
								path={ 'typography.color' }
								state={ 'hover' }
								{ ...linkOptions }
								defaultValue={ useInheritedTypographyValue(
									'a.states.hover',
									'color'
								) }
							/>
							<ColorWithPath
								label={ __( 'Icon color', 'kubio' ) }
								path="fill"
								{ ...iconOptions }
								defaultValue={ useInheritedTypographyValue(
									'a',
									'color'
								) }
							/>
							<RangeWithUnitControl
								label={ __( 'Space between items', 'kubio' ) }
								{ ...spaceBetween }
								max={ 100 }
							/>

							<TypographyControlPopupWithPath
								path={ 'typography' }
								{ ...linkOptions }
								{ ...typography }
								nodeType={ 'a' }
							/>
						</ToolbarPopover>
					</>
				) }
			</ToolbarRegion>
		</>
	);
} );
