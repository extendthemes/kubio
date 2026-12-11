import { STORE_KEY } from '@kubio/constants';
import { Button, Icon } from '@wordpress/components';
import { useRegistry } from '@wordpress/data';
import { useCallback } from '@wordpress/element';
import { __, _x } from '@wordpress/i18n';
import { addCircleIcon } from '@kubio/icons';
import classNames from 'classnames';
import { useKubioNavButtonsToggle } from '../hooks/use-kubio-nav-buttons-toggle';

export const NavigationAddElementButton = ( { name } ) => {
	const registry = useRegistry();

	const { isActive } = useKubioNavButtonsToggle( name );

	// opens the blocks inserter, clicked again it stays open ( like the other dark sidebar buttons )
	const onOpenInserter = useCallback( () => {
		registry.dispatch( STORE_KEY ).setOpenInserter( true, null );
	}, [ registry ] );

	return (
		<Button
			className={ classNames(
				'kubio-navigation-button kubio-navigation-add-element-button icon-and-text',
				{
					'is-active': isActive,
				}
			) }
			onClick={ onOpenInserter }
			showTooltip={ true }
			tooltipPosition="middle right"
			label={ __( 'Add blocks', 'kubio' ) }
		>
			<Icon size="30" icon={ addCircleIcon } />
			<span>{ _x( 'Add', 'editor sidebar button', 'kubio' ) }</span>
		</Button>
	);
};
