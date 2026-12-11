import {
	ToolbarEffectsPopover,
	toolbarFactory,
	ToolbarRegion,
	ToolbarTextAlignControl,
} from '@kubio/controls';
import { useInheritedTextAlign } from '@kubio/global-data';
import { useMemo } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import {
	alignCenter,
	alignJustify,
	alignLeft,
	alignRight,
} from '@wordpress/icons';
import { useEffectsToolbarPanelState } from '../contexts';
import EffectsPanel from '../inspector/style/effects';
import HeadingLevelDropdown from '../toolbar/heading-level-dropdown';

export const alignmentControls = [
	{
		icon: alignLeft,
		title: __( 'Align text left', 'kubio' ),
		align: 'left',
	},
	{
		icon: alignCenter,
		title: __( 'Align text center', 'kubio' ),
		align: 'center',
	},
	{
		icon: alignRight,
		title: __( 'Align text right', 'kubio' ),
		align: 'right',
	},
	{
		icon: alignJustify,
		title: __( 'Justify text', 'kubio' ),
		align: 'justify',
	},
];

export const HeadingToolbar = toolbarFactory(
	( { dataHelper, hasSelection } ) => {
		const { setState } = useEffectsToolbarPanelState();

		const headerType = dataHelper.usePropPath( 'level', {
			media: 'desktop',
		} );
		const defaultTextAlign = useInheritedTextAlign( dataHelper );
		const textAlign = dataHelper.useStylePath(
			'textAlign',
			{},
			defaultTextAlign
		);

		// always next to the text ( 62344 ): with None it moved to the toolbar button, the popover jumped when the
		// effect changed
		const effectsPanelProps = useMemo( () => {
			return {
				expectedHeight: '400px',
				// anchorMode: 'block',
				focusOnMount: true,
				onOpen: () => {
					setState( true );
				},
				onClose: () => {
					setState( false );
				},
			};
		}, [ setState ] );

		return (
			<>
				{ ! hasSelection && (
					<>
						<ToolbarRegion name="alignLayout">
							<ToolbarTextAlignControl
								value={ textAlign.value }
								onChange={ textAlign.onChange }
								alignmentControls={ alignmentControls }
							/>
						</ToolbarRegion>
						<ToolbarRegion name="type">
							<HeadingLevelDropdown
								selectedLevel={ headerType.value }
								onChange={ headerType.onChange }
							/>
						</ToolbarRegion>
						<ToolbarRegion name="styling">
							<ToolbarEffectsPopover { ...effectsPanelProps }>
								<EffectsPanel withPanel={ false } />
							</ToolbarEffectsPopover>
						</ToolbarRegion>
					</>
				) }
			</>
		);
	}
);
