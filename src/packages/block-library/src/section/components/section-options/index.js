import { DropdownWithHover } from '@kubio/controls';
import { useActiveMedia, useDeepMemo } from '@kubio/core';
import { useCurrentInspectorTab } from '@kubio/inspectors';
import {
	Button,
	MenuGroup,
	MenuItem,
	withFilters,
} from '@wordpress/components';
import { useDispatch, useSelect } from '@wordpress/data';
import { useCallback, useRef, useState } from '@wordpress/element';
import { cog } from '@wordpress/icons';
import classnames from 'classnames';
import _, { isFunction } from 'lodash';
import { useUIOverlayFocus } from '../../../common/hooks/use-ui-overlay-focus';
import { STORE_KEY } from '@kubio/constants';
import { applyFilters } from '@wordpress/hooks';

/**
 * menu items needs to have this structure
 * [
 * 		[
 * 			{
 * 			 enabled: function | boolean
 * 			 label: string
 *	 		 action: function
 * 			}
 * 		]
 * ]
 */

function SectionOptions( {
	isHovered,
	menuItems = [],
	beforeSettingsButton,
	afterSettingsButton,
	...props
} ) {
	const dropdownRef = useRef();

	const [ popupVisible, setPopupVisible ] = useState( false );

	const noItems = menuItems.length === 0;
	const showSectionOptions = isHovered || popupVisible;
	const activeMedia = useActiveMedia();
	const blockName = props?.dataHelper?.blockName;
	const showSectionHoverControl = applyFilters(
		'kubio.section-ai-options.showSectionHoverControl',
		true,
		blockName,
		activeMedia
	);

	if ( noItems || ! showSectionHoverControl ) {
		return <></>;
	}

	const buttonBaseClass = 'kubio-section-options-button';
	const toggleButton = <Button icon={ cog } className={ buttonBaseClass } />;

	return (
		<div
			className={ classnames( 'kubio-sections-options-container', {
				'kubio-sections-options-container--hovered': showSectionOptions,
			} ) }
		>
			{ isFunction( beforeSettingsButton )
				? beforeSettingsButton( {
						isHovered,
						buttonBaseClass,
						setPopupVisible,
				  } )
				: beforeSettingsButton }
			<DropdownWithHover
				className="kubio-dropdown-with-hover__section-options"
				ref={ dropdownRef }
				onToggle={ setPopupVisible }
				toggleElement={ toggleButton }
			>
				<>
					{ showSectionOptions && (
						<SectionOptionsContent
							menuItems={ menuItems }
							dropdownRef={ dropdownRef }
							{ ...props }
							showSectionOptions={ showSectionOptions }
						/>
					) }
				</>
			</DropdownWithHover>
			{ isFunction( afterSettingsButton )
				? beforeSettingsButton( {
						isHovered,
						buttonBaseClass,
						setPopupVisible,
				  } )
				: afterSettingsButton }
		</div>
	);
}

const SectionOptionsWithFilters = withFilters(
	'kubio.components.section-hover-options'
)( SectionOptions );

function SectionOptionsContent( { dataHelper, menuItems = [], dropdownRef } ) {
	const actionHooks = useDispatch( 'core/block-editor' );
	const coreActionHooks = useDispatch( 'core' );
	const selectHooks = useSelect( ( select ) => {
		return select( 'core/block-editor' );
	} );
	const activeMedia = useActiveMedia();
	const [ , setDisplayedTab ] = useCurrentInspectorTab();
	const { debouncedShowOverlay } = useUIOverlayFocus();
	const { openSidebar = _.noop } = useDispatch( STORE_KEY ) || {};

	const onSelectPanel = useCallback(
		( tab, panelClass ) => {
			openSidebar( 'block-inspector' );
			setDisplayedTab( tab );
			debouncedShowOverlay( panelClass );
		},
		[ debouncedShowOverlay, openSidebar, setDisplayedTab ]
	);

	const mergedHooks = {
		...selectHooks,
		...actionHooks,
		...coreActionHooks,
		onSelectPanel,
	};
	const onClosePopup = _.get( dropdownRef, [ 'current', 'onClose' ], _.noop );

	//SectionOptionsContent is remounted when the dropdown is visible so we only compute what items to show when mounted
	const computedMenuItems = useDeepMemo( () => {
		let groups = _.cloneDeep( menuItems );
		if ( ! Array.isArray( _.get( groups, '0' ) ) ) {
			groups = [ groups ];
		}
		const newGroups = [];
		groups.forEach( ( items ) => {
			const enabledItems = items.filter( ( item ) => {
				let enabled = _.get( item, 'enabled', true );
				if ( typeof enabled === 'function' ) {
					enabled = enabled( dataHelper, mergedHooks );
				}
				return enabled;
			} );
			if ( enabledItems.length > 0 ) {
				newGroups.push( enabledItems );
			}
		} );

		return newGroups;
	}, [] );

	return (
		<>
			{ computedMenuItems.map( ( group, index ) => {
				return (
					<MenuGroup key={ index }>
						{ group.map( ( item, itemIndex ) => {
							const subItems = _.get( item, 'subItems' );
							let component = (
								<MenuItem
									className={ classnames( {
										'kubio-has-submenu-item': subItems,
									} ) }
									key={ `${ index } - ${ itemIndex }` }
									onClick={ ( event ) => {
										item?.action( {
											dataHelper,
											hooks: mergedHooks,
											event,
											activeMedia,
										} );
										onClosePopup();
									} }
								>
									{ isFunction( item?.label )
										? item?.label( dataHelper )
										: item?.label }
								</MenuItem>
							);

							if ( subItems ) {
								const toggleElement = component;
								const subItemsComponents = subItems.map(
									( item, itemIndex ) => {
										return (
											<MenuItem
												key={ `submenu-${ itemIndex }` }
												onClick={ ( event ) => {
													item?.action( {
														dataHelper,
														hooks: mergedHooks,
														event,
														activeMedia,
													} );
													onClosePopup();
												} }
											>
												{ item?.label }
											</MenuItem>
										);
									}
								);
								component = (
									<DropdownWithHover
										key={ `dropdown-${ itemIndex }` }
										popoverProps={ {
											className:
												'kubio-dropdown-with-hover__popover kubio-dropdown-with-hover__section-options__submenu',
											position: 'middle left',
										} }
										toggleElement={ toggleElement }
									>
										{ subItemsComponents }
									</DropdownWithHover>
								);
							}
							return (
								<div key={ `${ index } - ${ itemIndex }` }>
									{ component }
								</div>
							);
						} ) }
					</MenuGroup>
				);
			} ) }
		</>
	);
}

export * from './menu-items';
export * from './use-sections-options-props';
export { SectionOptionsWithFilters as SectionOptions };
