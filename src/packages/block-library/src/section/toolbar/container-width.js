import { BlockControls } from '@wordpress/block-editor';
import {
	Flex,
	MenuGroup,
	Dropdown,
	MenuItemsChoice,
	ToolbarButton,
	ToolbarGroup,
	FlexItem,
	FlexBlock,
} from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { stretchWide, stretchFullWidth, Icon } from '@wordpress/icons';
import { DOWN } from '@wordpress/keycodes';

import { widthTypesOptions, WidthTypesEnum } from '../config';
const POPOVER_PROPS = {
	isAlternate: true,
};

const ContainerWidth = ( { dataHelper } ) => {
	const width = dataHelper.getProp( 'width' );
	const setContainerWidth = ( nextValue ) => {
		dataHelper.setProp( 'width', nextValue );
	};

	return (
		<BlockControls>
			<ToolbarGroup>
				<Dropdown
					popoverProps={ POPOVER_PROPS }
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
								onClick={ onToggle }
								aria-expanded={ isOpen }
								onKeyDown={ openOnArrowDown }
							/>
						);
					} }
					renderContent={ () => (
						<MenuGroup
							className={ 'kubio-toolbar-container-width' }
						>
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
			</ToolbarGroup>
		</BlockControls>
	);
};

export { ContainerWidth };
