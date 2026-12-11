import { WizardControl } from '../wizard-control';
import { __ } from '@wordpress/i18n';
import { useMemo, useState } from '@wordpress/element';
import { uploadMedia } from '@wordpress/media-utils';

import { FormFileUpload, Spinner, Icon } from '@wordpress/components';
import classnames from 'classnames';

const WebsiteLogo = ( { ...props } ) => {
	const [ showLogo, setShowLogo ] = useState( false );
	return (
		<div className="kubio-black-wizard-onboarding__logo__container">
			{ /* eslint-disable-next-line jsx-a11y/anchor-is-valid -- a link-styled toggle, a <button> would need a style reset */ }
			<a
				role="button"
				tabIndex={ 0 }
				className={ classnames(
					'kubio-black-wizard-onboarding__logo__toggler',
					{
						'kubio-black-wizard-onboarding__logo__toggler--active':
							showLogo,
					}
				) }
				onClick={ () => setShowLogo( ! showLogo ) }
				onKeyDown={ ( event ) => {
					if ( event.key === 'Enter' || event.key === ' ' ) {
						event.preventDefault();
						setShowLogo( ! showLogo );
					}
				} }
			>
				{ __( 'Add logo', 'kubio' ) }
			</a>
			<WebsiteLogoInner { ...props } showLogo={ showLogo } />
		</div>
	);
};

const WebsiteLogoInner = ( {
	updateLocalAIDataPath,
	getSiteContextValue,
	showLogo,
} ) => {
	const websiteLogo = {
		value: getSiteContextValue( 'website_logo' ),
		onChange: ( value ) => {
			const changes = [ [ 'siteContext.website_logo', value ] ];
			updateLocalAIDataPath( changes );
		},
	};

	const [ file, setFile ] = useState( null );
	const [ isUploading, setIsUploading ] = useState( false );
	const [ error, setError ] = useState( null );

	const logoUrl = useMemo( () => {
		let url = null;

		if ( file ) {
			url = file.url;
		} else if ( websiteLogo.value ) {
			url = websiteLogo.value.url;
		}
		return url;
	}, [ file, websiteLogo.value ] );

	const currentFilename = useMemo( () => {
		let url = null;
		if ( file ) {
			url = file.url;
		} else if ( websiteLogo.value ) {
			url = websiteLogo.value.url;
		}
		if ( ! url ) {
			return url;
		}

		return url.split( '/' ).pop();
	}, [ file, websiteLogo.value ] );

	const onUploadFile = async ( event ) => {
		setIsUploading( true );

		await uploadMedia( {
			allowedTypes: [ 'image' ],
			filesList: event.currentTarget.files,
			onFileChange: ( files ) => onFileChange( files, event.target ),
			onError: ( err ) => {
				if ( err.code === 'MIME_TYPE_NOT_SUPPORTED' ) {
					setError( 'Sorry, this file type is not supported.' );
				} else {
					setError( 'Something went wrong. Please, try again.' );
				}
				setError( err.message );
				setIsUploading( false );
			},
		} );
	};

	const onFileChange = ( files, inputElement ) => {
		setFile( files[ 0 ] );
		const websiteLogoValue = {
			id: files[ 0 ].id,
			url: files[ 0 ].url,
		};
		websiteLogo.onChange( websiteLogoValue );

		inputElement.value = ''; // Reset input
		setIsUploading( false );
	};

	const removeLogo = () => {
		setFile( null );
		websiteLogo.onChange( null );
	};

	return (
		<WizardControl>
			<div
				className={ classnames( 'kubio-black-wizard-onboarding__logo', {
					'kubio-black-wizard-onboarding__logo--visible': showLogo,
					'kubio-black-wizard-onboarding__logo--hidden': ! showLogo,
				} ) }
			>
				<div className="kubio-black-wizard-onboarding__logo__control">
					<div className="kubio-black-wizard-onboarding__logo__button">
						<FormFileUpload
							accept={ 'image/*' }
							onChange={ onUploadFile }
							disabled={ isUploading }
						>
							{ __( 'Choose File', 'kubio' ) }
						</FormFileUpload>
					</div>
					{ isUploading && (
						<div className="kubio-black-wizard-onboarding__logo__loader">
							<Spinner />
						</div>
					) }
					<div className="kubio-black-wizard-onboarding__logo__text">
						{ currentFilename }
					</div>
					{ ( file || websiteLogo.value ) && (
						<Icon
							className="kubio-black-wizard-onboarding__logo__remove"
							size={ 17 }
							icon={ 'trash' }
							onClick={ removeLogo }
						/>
					) }
					{ logoUrl && (
						<img
							src={ logoUrl }
							alt={ 'logo' }
							className="kubio-black-wizard-onboarding__logo__image"
						/>
					) }
				</div>
				{ ! isUploading && error && (
					<div className="kubio-black-wizard-onboarding__logo__errors">
						{ error }
					</div>
				) }
			</div>
		</WizardControl>
	);
};
export { WebsiteLogo };
