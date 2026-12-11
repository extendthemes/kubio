import { Button, Icon } from '@wordpress/components';
import { __, _x } from '@wordpress/i18n';
import { stylesSwatchBookIcon } from '@kubio/icons';
import { useKubioNavButtonsToggle } from '../hooks/use-kubio-nav-buttons-toggle';
import { useEffect } from '@wordpress/element';
import classNames from 'classnames';
import { preloadPresetFonts } from './style-presets/preset-fonts';

export const NavigationGeneralStyle = ( { name } ) => {
	const { isActive, openPanel } = useKubioNavButtonsToggle( name );

	// the fonts of the Design panel typography previews, before it opens
	useEffect( () => {
		preloadPresetFonts();
	}, [] );

	return (
		<Button
			className={ classNames(
				'kubio-navigation-button kubio-navigation-structure-button icon-and-text',
				{
					'is-active': isActive,
				}
			) }
			showTooltip={ true }
			tooltipPosition="middle right"
			label={ __( 'Site design', 'kubio' ) }
			onClick={ openPanel }
		>
			<Icon size="30" icon={ stylesSwatchBookIcon } />
			<span>{ _x( 'Design', 'editor sidebar button', 'kubio' ) }</span>
		</Button>
	);
};
