/**
 * WordPress dependencies
 */
import { Button, Icon } from '@wordpress/components';
import { useDispatch } from '@wordpress/data';
import { sitePagesIcon } from '@kubio/icons';
import { __, _x } from '@wordpress/i18n';
import classNames from 'classnames';
import { STORE_KEY } from '../../../store/constants';
import { useKubioNavButtonsToggle } from '../hooks/use-kubio-nav-buttons-toggle';

function NavigationToggle( { name } ) {
	const { setIsNavigationPanelOpened } = useDispatch( STORE_KEY );

	const { isActive, openPanel } = useKubioNavButtonsToggle( name );

	const onClick = () => {
		openPanel();
		setIsNavigationPanelOpened( true );
	};

	return (
		<Button
			className={ classNames(
				'kubio-navigation-button icon-and-text kubio-navigation-structure-button',
				{
					'is-active': isActive,
				}
			) }
			onClick={ onClick }
			showTooltip
			tooltipPosition="middle right"
			label={ __( 'Pages, posts and templates', 'kubio' ) }
		>
			<Icon icon={ sitePagesIcon } size="30" />
			<span>{ _x( 'Pages', 'editor sidebar button', 'kubio' ) }</span>
		</Button>
	);
}

export default NavigationToggle;
