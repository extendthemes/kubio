import { InputControl } from '@kubio/controls';
import {
	BaseControl,
	Button,
	Flex,
	Modal,
	Notice,
} from '@wordpress/components';
import {
	forwardRef,
	useImperativeHandle,
	useRef,
	useState,
} from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import classNames from 'classnames';
import { createHigherOrderComponent } from '@wordpress/compose';
import {
	addImageSizeDataToPexelsUrl,
	getImageSizeIsNotOverFullHd,
	getIsValidUrlForGeneratedSitesEditor,
} from './utils';
import _ from 'lodash';
import { plus } from '@wordpress/icons';
import {
	fallbackImageSizes,
	UrlImageSizesControl,
	useUrlImageSizesData,
} from './url-image-sizes-control';

const PexelsGalleryPicker = ( { urls, onSelect } ) => {
	const [ showInputModal, setShowInputModal ] = useState( false );
	const [ validationError, setValidationError ] = useState();
	const itemRefs = useRef( [] );
	const [ localUrlsInputValues, setLocalsUrlInputValues ] = useState( urls );
	const [ isBusy, setIsBusy ] = useState( false );
	const onGetValidationErrorMessage = async ( urlsToValidate ) => {
		let errorMessage = false;

		for ( const url of urlsToValidate ) {
			const isValid = getIsValidUrlForGeneratedSitesEditor( url );
			if ( ! isValid ) {
				errorMessage =
					'Image url is invalid, only image from pexels are allowed';
			}

			const imageSizeIsNotOverFullHd =
				await getImageSizeIsNotOverFullHd( url );
			if ( ! imageSizeIsNotOverFullHd ) {
				return 'Image size is over full hd. Reduce the image size';
			}
		}

		return errorMessage;
	};

	const onUpdatePexelsUrl = async () => {
		setIsBusy( true );
		const newLocalUrlsInputValues = [];
		for ( const item of itemRefs.current ) {
			const data = item.getSubmitData();
			const { url, urlImageSizes } = data;

			const width = urlImageSizes?.width
				? urlImageSizes?.width
				: fallbackImageSizes.width;
			const height = urlImageSizes?.height
				? urlImageSizes?.height
				: fallbackImageSizes.height;
			const newUrl = addImageSizeDataToPexelsUrl( {
				url,
				width,
				height,
			} );
			newLocalUrlsInputValues.push( newUrl );
		}

		setLocalsUrlInputValues( newLocalUrlsInputValues );

		const filteredUrls = newLocalUrlsInputValues.filter(
			( url ) => !! url
		);
		const errorMessage = await onGetValidationErrorMessage( filteredUrls );
		if ( errorMessage ) {
			setValidationError( errorMessage );
			return;
		} else if ( errorMessage ) {
			setValidationError( null );
		}
		const mappedData = filteredUrls.map( ( url ) => {
			return {
				id: null,
				url,
				alt: null,
				caption: null,
			};
		} );
		onSelect( mappedData );
		setShowInputModal( false );
		setIsBusy( false );
	};

	const onAddNewImage = () => {
		const newLocalUrlsInputValues = _.cloneDeep( localUrlsInputValues );
		_.set( newLocalUrlsInputValues, localUrlsInputValues.length, '' );
		setLocalsUrlInputValues( newLocalUrlsInputValues );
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
					<Flex align="center">
						<Button
							isPrimary
							onClick={ () => setShowInputModal( true ) }
							className={ 'kubio-button-100' }
						>
							{ __( 'Manage images', 'kubio' ) }
						</Button>
					</Flex>
				</Flex>
			</BaseControl>
			{ showInputModal && (
				<Modal
					className="kubio-pexels-gallery-picker"
					title={ __( 'Add Pexels URLs', 'kubio' ) }
					onRequestClose={ () => setShowInputModal( false ) }
				>
					<div className="kubio-pexels-gallery-picker__content">
						<p>
							<strong>
								To remove a image leave the input empty
							</strong>
						</p>
						{ localUrlsInputValues.map( ( url, index ) => {
							return (
								<IndividualInputControl
									ref={ ( el ) =>
										( itemRefs.current[ index ] = el )
									}
									key={ index }
									url={ url }
									index={ index }
								/>
							);
						} ) }

						<Button
							isPrimary
							onClick={ onAddNewImage }
							icon={ plus }
						>
							{ __( 'Add new Image', 'kubio' ) }
						</Button>

						{ validationError && (
							<>
								<hr />
								<Notice status="error" isDismissible={ false }>
									{ validationError }
								</Notice>
							</>
						) }

						<hr />
						<div className="kubio-pexels-gallery-picker__footer">
							<Button
								isPrimary
								onClick={ onUpdatePexelsUrl }
								isBusy={ isBusy }
							>
								{ __( 'Update', 'kubio' ) }
							</Button>
						</div>
					</div>
				</Modal>
			) }
		</>
	);
};
const IndividualInputControl = forwardRef( ( { url, index }, ref ) => {
	const [ localInput, setLocalInput ] = useState( url );
	const { urlImageSizes, setUrlImageSizes } = useUrlImageSizesData( {
		url: localInput,
	} );
	useImperativeHandle( ref, () => ( {
		getSubmitData: () => {
			return {
				url: localInput,
				urlImageSizes,
			};
		},
	} ) );
	return (
		<BaseControl key={ index } ref={ ref }>
			<InputControl
				label={ sprintf(
					// translators: %d: the image number in the gallery
					__( 'Pexels URL #%d', 'kubio' ),
					index + 1
				) }
				value={ localInput }
				onChange={ ( newValue ) => setLocalInput( newValue ) }
			/>
			<hr />
			<UrlImageSizesControl
				urlImageSizes={ urlImageSizes }
				setUrlImageSizes={ setUrlImageSizes }
			/>
		</BaseControl>
	);
} );
const withPexelsGalleryPicker = createHigherOrderComponent(
	( MediaPicker ) => ( props ) => {
		if ( ! props.multiple ) {
			return <MediaPicker { ...props } />;
		}
		return <PexelsGalleryPicker { ...props } />;
	}
);

export { withPexelsGalleryPicker };
