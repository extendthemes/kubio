import { __experimentalToolsPanelItem as ToolsPanelItem } from '@wordpress/components';
import { SelectControl } from '@wordpress/ui';
import { __, _x } from '@wordpress/i18n';
import type { ResolutionOption, ResolutionToolProps } from './types';

const DEFAULT_SIZE_OPTIONS: ResolutionOption[] = [
	{
		// kubio: the Kubio text domain
		label: _x(
			'Thumbnail',
			'Image size option for resolution control',
			'kubio'
		),
		value: 'thumbnail',
	},
	{
		// kubio: the Kubio text domain
		label: _x(
			'Medium',
			'Image size option for resolution control',
			'kubio'
		),
		value: 'medium',
	},
	{
		// kubio: the Kubio text domain
		label: _x(
			'Large',
			'Image size option for resolution control',
			'kubio'
		),
		value: 'large',
	},
	{
		// kubio: the Kubio text domain
		label: _x(
			'Full Size',
			'Image size option for resolution control',
			'kubio'
		),
		value: 'full',
	},
];

export default function ResolutionTool( {
	panelId,
	value,
	onChange,
	options = DEFAULT_SIZE_OPTIONS,
	defaultValue = DEFAULT_SIZE_OPTIONS[ 0 ].value,
	isShownByDefault = true,
	resetAllFilter,
}: ResolutionToolProps ) {
	const displayValue = value ?? defaultValue;
	return (
		<ToolsPanelItem
			hasValue={ () => displayValue !== defaultValue }
			// kubio: the Kubio text domain
			label={ __( 'Resolution', 'kubio' ) }
			onDeselect={ () => onChange( defaultValue ) }
			isShownByDefault={ isShownByDefault }
			panelId={ panelId }
			resetAllFilter={ resetAllFilter }
		>
			<SelectControl
				// kubio: the Kubio text domain
				label={ __( 'Resolution', 'kubio' ) }
				value={
					options.find( ( item ) => item.value === displayValue ) ??
					options.find( ( item ) => ! item.disabled ) ??
					null
				}
				items={ options }
				onValueChange={ ( item ) => onChange( item?.value ?? '' ) }
				// kubio: the Kubio text domain
				description={ __(
					'Select the size of the source image.',
					'kubio'
				) }
			/>
		</ToolsPanelItem>
	);
}
