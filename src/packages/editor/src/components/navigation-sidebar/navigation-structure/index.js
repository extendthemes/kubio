import { Button, Icon } from '@wordpress/components';
import { __, _x } from '@wordpress/i18n';
import { pageSectionsIcon } from '@kubio/icons';
import { KEEP_BLOCK_SETTINGS_SESSION_PROP } from '@kubio/constants';
import { useGlobalSessionProp } from '@kubio/editor-data';
import { useKubioNavButtonsToggle } from '../hooks/use-kubio-nav-buttons-toggle';
import classNames from 'classnames';

export const NavigationStructureButton = ( { name } ) => {
	const { isActive, openPanel } = useKubioNavButtonsToggle( name );
	const [ , setKeepBlockSettings ] = useGlobalSessionProp(
		KEEP_BLOCK_SETTINGS_SESSION_PROP,
		false
	);

	// the structure chosen by hand: the block settings stop opening on the next selections ( the page load's session
	// mode, navigation-sidebar; user, 2026-11-20 )
	const onClick = () => {
		setKeepBlockSettings( false );
		openPanel();
	};

	return (
		<Button
			className={ classNames(
				'kubio-navigation-button kubio-navigation-structure-button icon-and-text',
				{
					'is-active': isActive,
				}
			) }
			onClick={ onClick }
			showTooltip={ true }
			tooltipPosition="middle right"
			label={ __( 'Page structure', 'kubio' ) }
		>
			<Icon size="30" icon={ pageSectionsIcon } />
			<span>{ _x( 'Structure', 'editor sidebar button', 'kubio' ) }</span>
		</Button>
	);
};
