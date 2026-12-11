import {
	InputControl,
	MediaPicker,
	SeparatorHorizontalLine,
} from '@kubio/controls';
import { useSiteLogoImages } from '@kubio/global-data';
import { BaseControl, PanelBody } from '@wordpress/components';
import { useEntityProp } from '@wordpress/core-data';
import { useDispatch, useSelect } from '@wordpress/data';
import { useCallback } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

//There is a bug with saveEntityRecord if you save multiple values into root site.
//In the backend the data is saved ok but in the frontend you see old data. As a workaround save locally these changes
let siteIconId = null;

export const SiteIdentityPanel = () => {
	const {
		logoImage,
		alternateLogoImage,
		setLogoImage,
		setAlternateLogoImage,
	} = useSiteLogoImages();

	const [ siteName, setSiteName ] = useEntityProp( 'root', 'site', 'title' );

	const [ siteTagline, setSiteTagline ] = useEntityProp(
		'root',
		'site',
		'description'
	);

	const { siteIconUrl } = useSelect( ( select ) => {
		const { getEditedEntityRecord } = select( 'core' );
		const siteSettings = getEditedEntityRecord( 'root', 'site' );

		const siteIcon = siteIconId || siteSettings?.site_icon;

		const mediaItem =
			siteIcon &&
			select( 'core' ).getEntityRecord( 'root', 'media', siteIcon );
		return {
			siteIconUrl: mediaItem?.source_url,
		};
	}, [] );

	const { editEntityRecord } = useDispatch( 'core' );

	const setSiteIcon = useCallback(
		( newValue ) => {
			const newId = parseInt( newValue ) ?? undefined;
			siteIconId = newId;
			editEntityRecord( 'root', 'site', undefined, {
				site_icon: newId,
			} );
		},
		[ editEntityRecord ]
	);

	return (
		<PanelBody
			title={ __( 'Site Identity', 'kubio' ) }
			className={ 'kubio-site-identity-panel' }
		>
			<BaseControl
				label={ __( 'Site title', 'kubio' ) }
				id={ 'site-title-control' }
			>
				<InputControl
					value={ siteName || '' }
					onChange={ ( nextValue ) => setSiteName( nextValue ) }
				/>
			</BaseControl>

			<BaseControl
				label={ __( 'Tagline', 'kubio' ) }
				id={ 'tagline-control' }
			>
				<InputControl
					value={ siteTagline || '' }
					onChange={ ( nextValue ) => setSiteTagline( nextValue ) }
				/>
			</BaseControl>

			<SeparatorHorizontalLine />

			<BaseControl
				label={ __( 'Logo image', 'kubio' ) }
				id={ 'logo-image-control' }
			>
				<MediaPicker
					value={ logoImage }
					type={ 'image' }
					showButton
					compactPreview
					onReset={ () => {
						setLogoImage( null );
					} }
					buttonLabel={ __( 'Change image', 'kubio' ) }
					removeButtonLabel={ __( 'Reset image', 'kubio' ) }
					onChange={ ( image ) => setLogoImage( image.id ) }
				/>
			</BaseControl>

			<BaseControl
				label={ __( 'Alternate logo image', 'kubio' ) }
				id={ 'alternate-logo-image-control' }
			>
				<MediaPicker
					value={ alternateLogoImage }
					type={ 'image' }
					showButton
					compactPreview
					showRemoveButton
					onReset={ () => {
						setAlternateLogoImage( null );
					} }
					buttonLabel={ __( 'Change alternate', 'kubio' ) }
					removeButtonLabel={ __( 'Reset image', 'kubio' ) }
					onChange={ ( image ) => setAlternateLogoImage( image.url ) }
				/>
			</BaseControl>

			<SeparatorHorizontalLine />

			<BaseControl
				label={ __( 'Site Icon', 'kubio' ) }
				id={ 'site-icon-control' }
				help={ __(
					'Site Icons are what you see in browser tabs, bookmark bars, and within the WordPress mobile apps. Upload one here!',
					'kubio'
				) }
			>
				<MediaPicker
					value={ siteIconUrl !== '' ? siteIconUrl : null }
					type={ 'image' }
					showButton
					compactPreview
					showRemoveButton
					onReset={ () => {
						setSiteIcon( null );
					} }
					buttonLabel={ __( 'Set site icon', 'kubio' ) }
					onChange={ ( image ) => setSiteIcon( image.id ) }
				/>
			</BaseControl>
		</PanelBody>
	);
};
