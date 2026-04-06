import { ResetIcon } from '@kubio/icons';
import { InputControl } from '@kubio/controls';
import {
	BaseControl,
	Button,
	Flex,
	FlexBlock,
	FlexItem,
	FormToggle,
	Modal,
	Notice,
	withFilters,
} from '@wordpress/components';
import { useCallback, useEffect, useRef, useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import classNames from 'classnames';
import _ from 'lodash';
import { createHigherOrderComponent } from '@wordpress/compose';
import {
	getImageSizeIsNotOverFullHd,
	getIsValidUrlForGeneratedSitesEditor,
	getLoadedImgTagForUrl,
	addImageSizeDataToPexelsUrl,
} from './utils';
import {
	UrlImageSizesControl,
	useUrlImageSizesData,
	fallbackImageSizes,
} from './url-image-sizes-control';
const VideoPreview = ( { url } ) => {
	// noinspection JSXNamespaceValidation
	return <video src={ url } />;
};

const ImagePreview = ( { url, onError, onLoad } ) => {
	// eslint-disable-next-line jsx-a11y/alt-text
	return (
		<img
			src={ url }
			onError={ () => onError( 'image' ) }
			onLoad={ onLoad }
		/>
	);
};

const PexelsMediaPicker = ( {
	url: urlProp,
	value,
	onChange,
	onReset,
	type = 'image',
	showButton = false,
	showRemoveButton = false,
	buttonLabel = __( 'Change background image', 'kubio' ),
	removeButtonLabel = __( 'Remove image', 'kubio' ),
	label,
	withReset = false,
	toggable = false,
	toggleValue = false,
	updateToggleValue = _.noop,
	isProOnly = false,
	mediaId,
	upgradeUrlArgs = {},

	...otherProps
} ) => {
	const [ showInputModal, setShowInputModal ] = useState( false );
	const [ validationError, setValidationError ] = useState();
	const [ errorOnType, setErrorOnType ] = useState( '' );
	const [ isBusy, setIsBusy ] = useState( false );
	if ( urlProp && ! value ) {
		value = urlProp;
	}
	const url = value?.url ? value.url : value;
	const [ localUrlInputValue, setLocalUrlInputValue ] = useState( url );
	const { urlImageSizes, setUrlImageSizes } = useUrlImageSizesData( {
		url: localUrlInputValue,
	} );
	const onToggleChange = useCallback(
		() => updateToggleValue( ! toggleValue ),
		[ toggleValue, updateToggleValue ]
	);

	const handleFileErrors = ( allowedType ) => {
		setErrorOnType( allowedType );
	};
	const toggleRef = useRef();
	const clearErrorOnType = () => {
		setErrorOnType( '' );
	};
	const onGetValidationErrorMessage = async ( url ) => {
		const isValid = getIsValidUrlForGeneratedSitesEditor( url );
		if ( ! isValid ) {
			return 'Image url is invalid, only image from pexels are allowed';
		}
		const imageSizeIsNotOverFullHd =
			await getImageSizeIsNotOverFullHd( url );
		if ( ! imageSizeIsNotOverFullHd ) {
			return 'Image size is over full hd. Reduce the image size';
		}
		return false;
	};
	const onUpdatePexelsUrl = async () => {
		setIsBusy( true );
		const width = urlImageSizes?.width
			? urlImageSizes?.width
			: fallbackImageSizes.width;
		const height = urlImageSizes?.height
			? urlImageSizes?.height
			: fallbackImageSizes.height;
		const newUrl = addImageSizeDataToPexelsUrl( {
			url: localUrlInputValue,
			width,
			height,
		} );
		const errorMessage = await onGetValidationErrorMessage( newUrl );
		if ( errorMessage ) {
			setValidationError( errorMessage );
			setIsBusy( false );
			return;
		} else if ( errorMessage ) {
			setValidationError( null );
		}
		onChange( { url: newUrl } );
		setShowInputModal( false );
		setIsBusy( false );
	};

	return (
		<>
			<BaseControl
				className={ classNames(
					'kubio-media-picker-base-control',
					'kubio-control'
				) }
			>
				{ /*<BaseControl.VisualLabel>{label}</BaseControl.VisualLabel>*/ }
				<Flex justify={ 'space-between' } style={ { marginBottom: 5 } }>
					<FlexBlock>
						<BaseControl.VisualLabel>
							{ label }
						</BaseControl.VisualLabel>
					</FlexBlock>
					<FlexItem>
						<Flex>
							{ toggable && (
								<FlexItem>
									<div
										ref={ toggleRef }
										className={
											'kubio-popover-options-button__toggle'
										}
									>
										<FormToggle
											checked={ toggleValue }
											onChange={ ( newValue ) => {
												if ( isProOnly ) {
													setShowInputModal( true );
													return;
												}

												onToggleChange( newValue );
											} }
										/>
									</div>
								</FlexItem>
							) }
							{ withReset && (
								<FlexItem>
									<Button
										disabled={ toggable && ! toggleValue }
										isSmall
										icon={ ResetIcon }
										label={ __( 'Reset', 'kubio' ) }
										className={
											'kubio-popover-options-icon kubio-color-indicator-popover-reset-icon kubio-border-control-button'
										}
										onClick={ onReset }
									/>
								</FlexItem>
							) }
						</Flex>
					</FlexItem>
				</Flex>

				{ ( ! toggable || ( toggable && toggleValue ) ) && (
					<>
						<>
							<BaseControl>
								{ /* eslint-disable-next-line jsx-a11y/click-events-have-key-events */ }
								<div
									// onClick={open}
									className={ 'kubio-media-picker-container' }
									role="button"
									tabIndex="0"
								>
									{ type === 'image' && (
										<ImagePreview
											url={ url }
											onError={ handleFileErrors }
											onLoad={ clearErrorOnType }
										/>
									) }
									{ type === 'video' && (
										<VideoPreview url={ url } />
									) }
								</div>
							</BaseControl>

							{ showButton && (
								<Flex align="center">
									<Button
										isPrimary
										onClick={ () =>
											setShowInputModal( true )
										}
										className={ 'kubio-button-100' }
									>
										{ buttonLabel }
									</Button>

									{ _.isFunction( otherProps.secondaryButton )
										? otherProps.secondaryButton( {
												url,
												type,
												onChange,
										  } )
										: otherProps.secondaryButton }
								</Flex>
							) }

							{ showRemoveButton && (
								<Button
									onClick={ onReset }
									className={
										'kubio-button-100 kubio-media-reset-button'
									}
								>
									{ removeButtonLabel }
								</Button>
							) }
						</>
					</>
				) }
			</BaseControl>
			{ showInputModal && ! _.isEmpty( urlImageSizes ) && (
				<Modal
					className="kubio-pexels-media-picker"
					title={ __( 'Add Pexels URL', 'kubio' ) }
					onRequestClose={ () => setShowInputModal( false ) }
				>
					<div className="kubio-pexels-gallery-picker__content">
						<InputControl
							label={ __( 'Pexels URL', 'kubio' ) }
							value={ localUrlInputValue }
							onChange={ ( newValue ) =>
								setLocalUrlInputValue( newValue )
							}
						/>
						<hr />
						<UrlImageSizesControl
							urlImageSizes={ urlImageSizes }
							setUrlImageSizes={ setUrlImageSizes }
						/>
						{ validationError && (
							<>
								<hr />
								<Notice status="error" isDismissible={ false }>
									{ validationError }
								</Notice>
							</>
						) }

						<hr />
						<Button
							isPrimary
							onClick={ onUpdatePexelsUrl }
							isBusy={ isBusy }
						>
							{ __( 'Update', 'kubio' ) }
						</Button>
					</div>
				</Modal>
			) }
		</>
	);
};

const withPexelsMediaPicker = createHigherOrderComponent(
	( MediaPicker ) => ( props ) => {
		if ( props?.type === 'video' ) {
			return <></>;
		}

		return <PexelsMediaPicker { ...props } />;
	}
);

export { withPexelsMediaPicker };
