import { memo, useCallback, useMemo, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { CanvasIcon, ToggleControl } from '@kubio/controls';
import classnames from 'classnames';
import { createSlotFill } from '@wordpress/components';
import { SettingsControl } from './settings-control';
import { useDemoSitesData } from '../../../contexts';
import { useDemoPartsImport } from '../demo-part-importer';

const PredefinedLayoutsAdvancedSettings = createSlotFill(
	'PredefinedLayoutsAdvancedSettings'
);
const AdvancedSettings = memo( () => {
	const { shouldConvertGlobalColors, setShouldConvertGlobalColors } =
		useDemoPartsImport();

	return (
		<>
			<div className="kubio-predefined-layouts__preview-page__advanced-settings">
				<ToggleControl
					label={ __( 'Replace global styles', 'kubio' ) }
					value={ shouldConvertGlobalColors }
					onChange={ setShouldConvertGlobalColors }
				/>
			</div>
			<SettingsControl isOpen={ shouldConvertGlobalColors } />
		</>
	);
} );

export { AdvancedSettings, PredefinedLayoutsAdvancedSettings };
