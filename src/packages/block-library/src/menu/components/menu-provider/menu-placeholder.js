import {
	BlockPlaceholder,
	GutentagSelectControl,
	InputControl,
	LoadingPlaceholder,
} from '@kubio/controls';
import { BlockIcons } from '@kubio/icons';
import {
	BaseControl,
	Button,
	Flex,
	FlexBlock,
	FlexItem,
} from '@wordpress/components';
import { useDispatch, useSelect } from '@wordpress/data';
import { forwardRef, useMemo, useState } from '@wordpress/element';
import { sprintf, __ } from '@wordpress/i18n';
import classnames from 'classnames';
import { useMenusLocations } from './menu-hooks';

const CREATE_NEW_MENU = '__CREATE_NEW__';

function getPlaceholderInstructions( hasMenus, location ) {
	if ( hasMenus && location ) {
		return sprintf(
			// translators: %s is for the menu location name
			__(
				'Use an existing menu for `%s` location, or create a new one',
				'kubio'
			),
			location.description
		);
	} else if ( ! hasMenus && location ) {
		return sprintf(
			// translators: %s menu location name
			__( 'Create a new menu for `%s` location', 'kubio' ),
			location.description || location
		);
	} else if ( hasMenus && ! location ) {
		return __( 'Use an existing menu, or create a new one', 'kubio' );
	}

	return __( 'Create a new menu.', 'kubio' );
}

function MenuPlaceholderComponent( { location, onSelect, onChange }, ref ) {
	const [ selectedOption, setSelectedOption ] = useState( '' );
	const [ isPreparingMenu, setIsPreparingMenu ] = useState( false );
	const [ menuName, setMenuName ] = useState( '' );

	const { menus, isResolvingMenus, hasResolvedMenus } = useSelect(
		( select ) => {
			const {
				getMenus,
				isResolving,
				hasFinishedResolution,
				getMenuLocations: retrieveLocations,
			} = select( 'core' );

			const menusParameters = [ { per_page: -1 } ];

			return {
				menus: getMenus( ...menusParameters ),
				isResolvingMenus: isResolving( 'getMenus', menusParameters ),
				hasResolvedMenus: hasFinishedResolution(
					'getMenus',
					menusParameters
				),
				getMenuLocations: retrieveLocations,
			};
		},
		[ selectedOption ]
	);

	const { saveMenu } = useDispatch( 'core' );

	const hasMenus = !! ( hasResolvedMenus && menus?.length );
	const isLoading = isResolvingMenus || isPreparingMenu;
	const { updateLocationMenu } = useMenusLocations();

	const menusOptions = useMemo(
		() =>
			[
				{
					id: '',
					name: __( 'Select menu', 'kubio' ),
				},
				...( hasMenus ? menus : [] ),
				{
					id: CREATE_NEW_MENU,
					name: __( 'Create new menu', 'kubio' ),
				},
			].filter( Boolean ),
		[ menus, hasMenus ]
	);

	const saveTheMenu = async () => {
		const option = selectedOption || CREATE_NEW_MENU;
		let id = option;

		setIsPreparingMenu( true );
		if ( option === CREATE_NEW_MENU ) {
			const menu = await saveMenu( { name: menuName } );
			if ( menu ) {
				id = menu.id;
			}
		}

		if ( location && id ) {
			updateLocationMenu( location, id );
		} else {
			onSelect( id );
		}

		onChange( id );
	};

	const isButtonDisabled = useMemo( () => {
		if ( ! selectedOption && menusOptions.length ) {
			return true;
		}

		if ( ! selectedOption && ! menusOptions.length ) {
			return menuName.trim().length === 0;
		}

		if ( selectedOption === CREATE_NEW_MENU ) {
			return menuName.trim().length === 0;
		}

		return false;
	}, [ selectedOption, menuName, menusOptions ] );

	if ( isLoading ) {
		return <LoadingPlaceholder message={ __( 'Loading…', 'kubio' ) } />;
	}

	return (
		<BlockPlaceholder
			icon={ BlockIcons.DropdownMenu }
			title={ __( 'Kubio Menu', 'kubio' ) }
			description={ getPlaceholderInstructions( hasMenus, location ) }
		>
			<div
				ref={ ref }
				className="wp-block-navigation-placeholder__actions"
			>
				<BaseControl>
					<Flex direction={ 'column' }>
						{ menusOptions.length > 0 && (
							<FlexBlock>
								<BaseControl>
									<BaseControl.VisualLabel>
										{ __( 'Select menu', 'kubio' ) }
									</BaseControl.VisualLabel>

									<GutentagSelectControl
										className={ classnames(
											'wp-block-navigation-placeholder__select-control',
											{
												'has-menus': hasMenus,
											}
										) }
										value={ selectedOption }
										onChange={ ( selectedItem ) => {
											setSelectedOption( selectedItem );
										} }
										options={ menusOptions.map(
											( { id, name } ) => {
												return {
													value: id,
													label: name,
												};
											}
										) }
									/>
								</BaseControl>
							</FlexBlock>
						) }

						{ ( selectedOption === CREATE_NEW_MENU ||
							! menusOptions.length ) && (
							<FlexBlock>
								<BaseControl
									className={ 'kubio-create-menu-form' }
								>
									<InputControl
										label={ __( 'Menu name', 'kubio' ) }
										className={ 'kubio-create-menu-input' }
										value={ menuName }
										onChange={ setMenuName }
										onEnter={ saveTheMenu }
										placeholder={ __(
											'Please set a name',
											'kubio'
										) }
									/>
								</BaseControl>
							</FlexBlock>
						) }
					</Flex>
					<Flex>
						<FlexItem>
							<BaseControl>
								<Button
									isSecondary
									className="wp-block-navigation-placeholder__button"
									disabled={ isButtonDisabled }
									isBusy={ isPreparingMenu }
									onClick={ saveTheMenu }
								>
									{ selectedOption === CREATE_NEW_MENU ||
									! menusOptions.length
										? __( 'Create', 'kubio' )
										: __( 'Use selected menu', 'kubio' ) }
								</Button>
							</BaseControl>
						</FlexItem>
					</Flex>
				</BaseControl>
			</div>
		</BlockPlaceholder>
	);
}

const MenuPlaceholder = forwardRef( MenuPlaceholderComponent );

export { MenuPlaceholder };
