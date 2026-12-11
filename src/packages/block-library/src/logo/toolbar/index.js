import { layoutIcon } from '@kubio/icons';
import {
	SeparatorHorizontalLine,
	ToolbarAlignControl,
	toolbarFactory,
	ToolbarPopover,
	ToolbarRegion,
	ToolbarStylePopover,
} from '@kubio/controls';
import { __ } from '@wordpress/i18n';
import { link } from '@wordpress/icons';
import {
	AlternateLogoImageThumbnail,
	AlternateLogoToggle,
	LogoDisplayedImageControl,
	LogoImageThumbnail,
	LogoLinkControls,
	LogoTitleControl,
	LogoTypeControl,
	useAlternateLogo,
} from '../inspector/content/logo-properties';
import LogoStyle from '../inspector/style/logo';

export const Toolbar = toolbarFactory( ( { dataHelper } ) => {
	const layoutType = dataHelper.getProp( 'layoutType' );
	const hasImage = layoutType !== 'text';
	const hasTitle = layoutType !== 'image';
	const [ isAlternateEnabled ] = useAlternateLogo();

	// the same align as the inspector style panel: the logo container's justify content and align items
	const align = dataHelper.getStyle( 'justifyContent' );
	const onAlignChange = ( value ) => {
		dataHelper.setStyle( 'justifyContent', value ?? 'center' );
		dataHelper.setStyle( 'alignItems', value ?? 'center' );
	};

	return (
		<>
			<ToolbarRegion name="alignLayout">
				<ToolbarPopover
					label={ __( 'Layout', 'kubio' ) }
					icon={ layoutIcon }
				>
					<LogoTypeControl />
					{ hasTitle && <LogoTitleControl /> }
					{ /* the images picked here too, with the background's small pickers: the logo under
					the site title, the alternate one under its switch */ }
					{ hasImage && (
						<>
							<LogoImageThumbnail />
							<SeparatorHorizontalLine />
							<AlternateLogoToggle />
							{ isAlternateEnabled && (
								<>
									<AlternateLogoImageThumbnail />
									<LogoDisplayedImageControl />
								</>
							) }
						</>
					) }
				</ToolbarPopover>
				<ToolbarAlignControl
					value={ align }
					onChange={ onAlignChange }
					alignType={ ToolbarAlignControl.TYPES.CONTAINER }
					flexValues
				/>
			</ToolbarRegion>

			<ToolbarRegion name="content">
				<ToolbarPopover icon={ link } label={ __( 'Link', 'kubio' ) }>
					<LogoLinkControls />
				</ToolbarPopover>
			</ToolbarRegion>

			<ToolbarRegion name="styling">
				<ToolbarStylePopover>
					<LogoStyle withPanel={ false } showAlign={ false } />
				</ToolbarStylePopover>
			</ToolbarRegion>
		</>
	);
} );
