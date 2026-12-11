import {
	Flex,
	MenuGroup,
	Dropdown,
	MenuItemsChoice,
	ToolbarButton,
	FlexItem,
	FlexBlock,
} from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { stretchWide, stretchFullWidth, Icon } from '@wordpress/icons';
import { DOWN } from '@wordpress/keycodes';
import { useToolbarMenuPlacement } from '@kubio/controls';

import { widthTypesOptions, WidthTypesEnum } from '../config';
const POPOVER_PROPS = {
	isAlternate: true,
};

const ContainerWidth = ( { dataHelper, propOptions } ) => {
	const width = dataHelper.getProp( 'width', undefined, propOptions );
	const setContainerWidth = ( nextValue ) => {
		dataHelper.setProp( 'width', nextValue, propOptions );
	};
	// the toolbar popovers' placement ( above the toggle first )
	const menuPlacement = useToolbarMenuPlacement( {
		key: 'container-width',
		itemCount: widthTypesOptions.length,
		popoverProps: POPOVER_PROPS,
	} );

	return (
		<>
			<Dropdown
				popoverProps={ menuPlacement.popoverProps }
				renderToggle={ ( { onToggle, isOpen } ) => {
					const openOnArrowDown = ( event ) => {
						if ( ! isOpen && event.keyCode === DOWN ) {
							event.preventDefault();
							event.stopPropagation();
							onToggle();
						}
					};

					return (
						<ToolbarButton
							icon={
								width === WidthTypesEnum.BOXED
									? stretchWide
									: stretchFullWidth
							}
							label={ __( 'Container Width', 'kubio' ) }
							onClick={ ( event ) => {
								onToggle();
								menuPlacement.toggleProps.onClick( event );
							} }
							aria-expanded={ isOpen }
							onKeyDown={ openOnArrowDown }
						/>
					);
				} }
				renderContent={ () => (
					<MenuGroup className={ 'kubio-toolbar-container-width' }>
						<MenuItemsChoice
							choices={ widthTypesOptions.map(
								( { value, label } ) => ( {
									value,
									label: (
										<Flex>
											<FlexItem>
												<Icon
													icon={
														value ===
														WidthTypesEnum.BOXED
															? stretchWide
															: stretchFullWidth
													}
												/>
											</FlexItem>
											<FlexBlock>{ label }</FlexBlock>
										</Flex>
									),
								} )
							) }
							value={ width }
							onSelect={ ( nextValue ) =>
								setContainerWidth( nextValue )
							}
						/>
					</MenuGroup>
				) }
			/>
		</>
	);
};

export { ContainerWidth };
