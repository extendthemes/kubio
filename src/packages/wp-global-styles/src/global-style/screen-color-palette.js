/**
 * WordPress dependencies
 */
import { __, _x } from '@wordpress/i18n';
import {
	__experimentalToggleGroupControl as ToggleGroupControl,
	__experimentalToggleGroupControlOption as ToggleGroupControlOption,
} from '@wordpress/components';
import { useState } from '@wordpress/element';

/**
 * Internal dependencies
 */
import ColorPalettePanel from './color-palette-panel';
import GradientPalettePanel from './gradients-palette-panel';
import ScreenHeader from './header';

function ScreenColorPalette( { name } ) {
	const [ currentTab, setCurrentTab ] = useState( 'solid' );
	const parentMenu = name === undefined ? '' : '/blocks/' + name;

	return (
		<>
			<ScreenHeader
				back={ parentMenu + '/colors' }
				title={ __( 'Palette', 'kubio' ) }
				description={ __(
					'Palettes are used to provide default color options for blocks and various design tools. Here you can edit the colors with their labels.',
					'kubio'
				) }
			/>
			<ToggleGroupControl
				className="edit-site-screen-color-palette-toggle"
				value={ currentTab }
				onChange={ setCurrentTab }
				label={ __( 'Select palette type', 'kubio' ) }
				hideLabelFromVision
				isBlock
			>
				<ToggleGroupControlOption
					value="solid"
					label={ _x(
						'Solid',
						'a solid colour, not a gradient',
						'kubio'
					) }
				/>
				<ToggleGroupControlOption
					value="gradient"
					label={ __( 'Gradient', 'kubio' ) }
				/>
			</ToggleGroupControl>
			{ currentTab === 'solid' && <ColorPalettePanel name={ name } /> }
			{ currentTab === 'gradient' && (
				<GradientPalettePanel name={ name } />
			) }
		</>
	);
}

export default ScreenColorPalette;
