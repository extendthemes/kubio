import {
	faFacebook,
	faInstagram,
	faLinkedin,
	faPinterest,
	faTiktok,
	faWhatsapp,
	faXTwitter,
	faYoutube,
} from '@fortawesome/free-brands-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { GutentagSelectControl, InputControl } from '@kubio/controls';
import {
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { uploadMedia } from '@wordpress/media-utils';
import _, { map } from 'lodash';
import { getterSetterGenerator } from '../utils/control-getter-setter-generator';
import { withStepWrapper } from '../with-step-wrapper';

import { EMPTY_ARRAY, EMPTY_OBJECT } from '@kubio/constants';
import { RoundedDeleteIcon } from '@kubio/icons';
import { defaultAssetURL } from '@kubio/utils';
import {
	BaseControl,
	Button,
	DropdownMenu,
	Flex,
	FlexBlock,
	FlexItem,
	FormFileUpload,
	Icon,
	Popover,
	Spinner,
} from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { plus } from '@wordpress/icons';
import classnames from 'classnames';
import {
	getContentLanguageStyles,
	getContentLanguages,
} from '../../../languages';
import { Label } from './general-info-step';

const popularLanguages = [
	'en_US',
	'es_ES',
	'de_DE',
	'fr_FR',
	'en_GB',
	'ja_JP',
];

const initialSocialIcons = [
	{
		type: 'facebook',
		url: '',
	},
	{
		type: 'instagram',
		url: '',
	},
	{
		type: 'youtube',
		url: '',
	},
];

const availableSocials = [
	{
		name: 'facebook',
		label: __( 'Facebook', 'kubio' ),
		icon: <FontAwesomeIcon icon={ faFacebook } />,
		placeholder: 'https://www.facebook.com/...',
	},
	{
		name: 'twitter',
		label: __( 'Twitter', 'kubio' ),
		icon: <FontAwesomeIcon icon={ faXTwitter } />,
		placeholder: 'https://www.twitter.com/...',
	},
	{
		name: 'instagram',
		label: __( 'Instagram', 'kubio' ),
		icon: <FontAwesomeIcon icon={ faInstagram } />,
		placeholder: 'https://www.instagram.com/...',
	},
	{
		name: 'youtube',
		label: __( 'YouTube', 'kubio' ),
		icon: <FontAwesomeIcon icon={ faYoutube } />,
		placeholder: 'https://www.youtube.com/...',
	},
	{
		name: 'whatsapp',
		label: __( 'Whatsapp', 'kubio' ),
		icon: <FontAwesomeIcon icon={ faWhatsapp } />,
		placeholder: 'https://wa.me/+1xxxxxxxxxxx',
	},
	{
		name: 'tiktok',
		label: __( 'Tiktok', 'kubio' ),
		icon: <FontAwesomeIcon icon={ faTiktok } />,
		placeholder: 'https://www.tiktok.com/...',
	},
	{
		name: 'pinterest',
		label: __( 'Pinterest', 'kubio' ),
		icon: <FontAwesomeIcon icon={ faPinterest } />,
		placeholder: 'https://www.pinterest.com/...',
	},
	{
		name: 'linkedin',
		label: __( 'Linkedin', 'kubio' ),
		icon: <FontAwesomeIcon icon={ faLinkedin } />,
		placeholder: 'https://www.linkedin.com/...',
	},
];

const ContactInfoStep = withStepWrapper(
	( {
		data,
		updateData,
		rawUpdateData,
		setValidator,
		errors,
		isFrontPage = false,
		startWithAIFrontPage = false,
		isRegenerate = false,
	} ) => {
		const generateGetterSetter = useCallback(
			( path, fallback = '' ) =>
				getterSetterGenerator( data, path, updateData, fallback ),
			[ data, updateData ]
		);

		const websiteLogoGetterSetter = generateGetterSetter( 'website_logo' );

		const { cloudTags } = useSelect( ( select ) => {
			const { getSettings = _.noop } =
				select( 'kubio/edit-site' ) || EMPTY_OBJECT;
			const settings = getSettings() || EMPTY_OBJECT;
			const tags = settings?.kubioBlockTags || EMPTY_ARRAY;
			return {
				cloudTags: tags,
			};
		}, [] );

		const tagsOptions = useMemo( () => {
			return cloudTags.map( ( tag ) => {
				return {
					label: tag.label,
					value: tag.slug,
				};
			} );
		}, [ cloudTags ] );

		const generateRawGetterSetter = useCallback(
			( path, fallback = '' ) =>
				getterSetterGenerator( data, path, rawUpdateData, fallback ),
			[ data, rawUpdateData ]
		);

		// raw update data will skip the isModified check ( this will skip fields validation on the wizard step )
		const sectionsTag = generateRawGetterSetter( 'sections_tag' );

		const sectionTagSelectedRef = useRef();
		useEffect( () => {
			if ( tagsOptions.length === 0 || sectionTagSelectedRef.current ) {
				return;
			}

			if ( sectionsTag.value ) {
				return;
			}

			//only allow shadow and flat
			const allowedTagValues = [ 'shadow', 'flat' ];
			const filteredTagsOptions = tagsOptions.filter( ( { value } ) => {
				return allowedTagValues.includes( value );
			} );
			const randomIndex = Math.floor(
				// eslint-disable-next-line no-restricted-syntax
				Math.random() * filteredTagsOptions.length
			);
			const defaultSlugValue = filteredTagsOptions[ randomIndex ].value;
			sectionTagSelectedRef.current = defaultSlugValue;
			sectionsTag.onChange( defaultSlugValue );
		}, [
			tagsOptions,
			sectionsTag.value,
			sectionsTag,
			isFrontPage,
			isRegenerate,
			startWithAIFrontPage,
		] );

		const languageOptions = useMemo( () => {
			const availableLanguages = map(
				getContentLanguages(),
				( label, value ) => ( {
					label,
					value,
				} )
			);

			return [
				{
					items: availableLanguages
						.filter( ( langue ) =>
							popularLanguages.includes( langue.value )
						)
						.sort( ( a, b ) => {
							return (
								popularLanguages.indexOf( a.value ) -
								popularLanguages.indexOf( b.value )
							);
						} ),
				},
				{
					items: availableLanguages.filter(
						( language ) =>
							! popularLanguages.includes( language.value )
					),
				},
			];
		}, [] );

		const languageStyles = useMemo(
			() =>
				map(
					getContentLanguageStyles(),
					( { label, description }, value ) => ( {
						label,
						description,
						value,
					} )
				),
			[]
		);

		// the language should not be preselected
		const language = generateGetterSetter( 'language', '' );

		useEffect( () => {
			setValidator( () => {
				const nextErrors = {
					language: null,
				};

				if ( ! language.value ) {
					nextErrors.language = __(
						'Website language is required',
						'kubio'
					);
				}

				return nextErrors;
			} );
		}, [ language.value, setValidator ] );

		return (
			<div className="kubio-ai-wizard__columns-layout">
				<div className="kubio-ai-wizard-form-fields">
					<InputControl
						label={
							<span>
								{ __( 'Email address', 'kubio' ) }
								<span
									className={
										'components-base-control__label__appendix'
									}
								>
									(
									{
										// translators: the field can be left empty, as opposed to required ( after a field label, and a checkout field option: Hidden / Optional / Required )
										__( 'Optional', 'kubio' )
									}
									)
								</span>
							</span>
						}
						className={ classnames(
							errors?.email && 'has-errors'
						) }
						{ ...generateGetterSetter( 'contact.email' ) }
					/>

					<InputControl
						label={
							<>
								{ __( 'Phone number', 'kubio' ) }
								<span
									className={
										'components-base-control__label__appendix'
									}
								>
									{ __( '(Optional)', 'kubio' ) }
								</span>
							</>
						}
						{ ...generateGetterSetter( 'contact.phone' ) }
					/>

					<InputControl
						label={
							<>
								{ __( 'Address', 'kubio' ) }
								<span
									className={
										'components-base-control__label__appendix'
									}
								>
									({ __( 'Optional', 'kubio' ) })
								</span>
							</>
						}
						{ ...generateGetterSetter( 'contact.address' ) }
					/>

					<SocialIcons
						{ ...generateGetterSetter(
							'contact.socials',
							initialSocialIcons
						) }
					/>
				</div>
				<div className="kubio-ai-wizard-form-fields">
					<GutentagSelectControl
						label={
							<Label
								label={ __( 'Website language', 'kubio' ) }
								field={ 'language' }
								errors={ errors }
							/>
						}
						inlineLabel={ false }
						options={ languageOptions }
						placeholder={ __( 'Select language', 'kubio' ) }
						popoverClassName={
							'kubio-ai-wizard__select-control-dropdown'
						}
						{ ...language }
					/>

					<GutentagSelectControl
						label={ __( 'Language style', 'kubio' ) }
						inlineLabel={ false }
						options={ languageStyles }
						itemRenderer={ ( item ) => {
							return (
								<div className="kubio-ai-language-style-select-item">
									<span>{ item.label }</span>
									<span>{ item.description }</span>
								</div>
							);
						} }
						popoverClassName={
							'kubio-ai-wizard__select-control-dropdown'
						}
						{ ...generateGetterSetter(
							'language_style',
							'natural'
						) }
					/>

					{ KUBIO_ENV.AI_INTERNALS && (
						<GutentagSelectControl
							label={ __( 'Website style', 'kubio' ) }
							inlineLabel={ false }
							options={ tagsOptions }
							popoverClassName={
								'kubio-ai-wizard__select-control-dropdown'
							}
							{ ...sectionsTag }
						/>
					) }

					<WebsiteLogoUpload
						websiteLogo={ websiteLogoGetterSetter }
					/>
				</div>
			</div>
		);
	}
);

const WebsiteLogoUpload = ( { websiteLogo } ) => {
	const [ file, setFile ] = useState( null );
	const [ isUploading, setIsUploading ] = useState( false );
	const [ error, setError ] = useState( null );

	const getLogoUrl = useCallback( () => {
		let url = defaultAssetURL( '/logo-fallback.png' );

		if ( file ) {
			url = file.url;
		} else if ( websiteLogo.value ) {
			url = websiteLogo.value.url;
		}
		return url;
	}, [ file, websiteLogo.value ] );

	const getCurrentFilename = useCallback( () => {
		let url = __( 'No file selected', 'kubio' );
		if ( file ) {
			url = file.url;
		} else if ( websiteLogo.value ) {
			url = websiteLogo.value.url;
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
		websiteLogo.onChange( {
			id: files[ 0 ].id,
			url: files[ 0 ].url,
		} );

		inputElement.value = ''; // Reset input
		setIsUploading( false );
	};

	const removeLogo = () => {
		setFile( null );
		websiteLogo.onChange( null );
	};

	const onClickImage = ( e ) => {
		const uploadButton = e.target
			.closest( '.kubio-ai-wizard__website-logo' )
			.querySelector( '.components-form-file-upload button' );
		if ( uploadButton ) {
			uploadButton.click();
		}
	};

	return (
		<Flex
			className={ 'kubio-ai-wizard__website-logo' }
			direction={ 'column' }
			gap={ 1.5 }
		>
			<span className={ 'components-base-control__label' }>
				{ __( 'Website logo', 'kubio' ) }
				<span className={ 'components-base-control__label__appendix' }>
					({ __( 'Optional', 'kubio' ) })
				</span>
			</span>
			<Flex className={ 'kubio-ai-wizard__columns-layout' } gap={ 5 }>
				<FlexItem
					className={ 'kubio-ai-wizard__website-logo__image-wrapper' }
					onClick={ onClickImage }
				>
					<img src={ getLogoUrl() } alt={ 'logo' } />
				</FlexItem>
				<Flex direction={ 'column' } justify={ 'space-between' }>
					<span>
						{ __(
							"Upload an image file with your company's logo",
							'kubio'
						) }
					</span>
					<Flex justify={ 'flex-start' }>
						<FormFileUpload
							accept={ 'image/*' }
							onChange={ onUploadFile }
							disabled={ isUploading }
						>
							{ __( 'Upload a file', 'kubio' ) }
						</FormFileUpload>

						{ isUploading && <Spinner /> }

						{ ! isUploading && error && <span>{ error }</span> }
					</Flex>

					<Flex
						className={
							'kubio-ai-wizard__website-logo__filename-wrapper'
						}
						justify={ 'space-between' }
					>
						<span>{ getCurrentFilename() }</span>
						{ ( file || websiteLogo.value ) && (
							<Icon
								size={ 17 }
								icon={ 'no' }
								onClick={ removeLogo }
							/>
						) }
					</Flex>
				</Flex>
			</Flex>
		</Flex>
	);
};

const socialsByName = _.keyBy( availableSocials, 'name' );
const getIcon = ( type ) => {
	return socialsByName[ type ].icon;
};

const SocialIcon = ( { type, url, onRemove, onChange } ) => {
	const iconRef = useRef();
	const [ isPopoverVisible, setIsPopoverVisible ] = useState( false );
	const [ inputValue, setInputValue ] = useState( url );

	const onSubmit = useCallback(
		( event, nextInputValue ) => {
			event?.preventDefault();
			event?.stopPropagation();
			onChange( {
				type,
				url: nextInputValue ? nextInputValue : inputValue,
			} );
			setIsPopoverVisible( false );
		},
		[ inputValue, onChange, type ]
	);

	const placeholder = useMemo( () => {
		return socialsByName[ type ].placeholder || __( 'No URL set', 'kubio' );
	}, [ type ] );

	const onInputChange = ( e ) => {
		setInputValue( e.target.value );
	};
	return (
		<>
			<div
				ref={ iconRef }
				className={ classnames( 'kubio-ai-contact-step__social-icon', {
					'kubio-ai-contact-step__social-icon--is-selected':
						isPopoverVisible,
				} ) }
			>
				<Icon
					size={ 22 }
					icon={ getIcon( type ) }
					onClick={ () => setIsPopoverVisible( true ) }
				/>
				<Icon
					size={ 12 }
					icon={ RoundedDeleteIcon }
					onClick={ () => onRemove( type ) }
				/>
			</div>
			{ isPopoverVisible && (
				<Popover
					anchor={ iconRef.current }
					onFocusOutside={ () => setIsPopoverVisible( false ) }
					variant="unstyled"
					offset={ 4 }
				>
					<form
						className={ 'kubio-ai-wizard__edit-social-icon' }
						onSubmit={ onSubmit }
					>
						<Flex gap={ 0 }>
							<FlexBlock>
								<InputControl
									value={ inputValue }
									onInput={ onInputChange }
									placeholder={ placeholder }
								/>
							</FlexBlock>

							<FlexItem
								className={
									'kubio-ai-wizard__edit-social-icon__button-wrapper'
								}
							>
								<Button type="submit">
									{ __( 'Apply', 'kubio' ) }
								</Button>
							</FlexItem>
						</Flex>
					</form>
				</Popover>
			) }
		</>
	);
};

const SocialIcons = ( { value, onChange } ) => {
	const onAddIcon = useCallback(
		( name ) => {
			onChange( [
				...value,
				{
					type: name,
					url: '',
				},
			] );
		},
		[ onChange, value ]
	);

	const onRemove = useCallback(
		( name ) => {
			onChange( value.filter( ( item ) => item.type !== name ) );
		},
		[ onChange, value ]
	);

	const onUpdate = useCallback(
		( update ) => {
			onChange(
				value.map( ( item ) => {
					if ( item.type === update.type ) {
						item = {
							...item,
							...update,
						};
					}

					return item;
				} )
			);
		},
		[ onChange, value ]
	);

	useEffect( () => {
		const contactStepClass = 'kubio-ai-wizard--contact-step';
		document?.body?.classList?.toggle( contactStepClass, true );

		return () => {
			document?.body?.classList?.toggle( contactStepClass, false );
		};
	}, [] );

	const remainingSocials = useMemo( () => {
		const usedSocials = value.map( ( item ) => item.type );
		return availableSocials.filter( ( social ) => {
			return ! usedSocials.includes( social.name );
		} );
	}, [ value ] );

	return (
		<div className="kubio-ai-wizard__social-media">
			<BaseControl id={ 'social-media-control' }>
				<BaseControl.VisualLabel>
					{ __( 'Social media', 'kubio' ) }
					<span
						className={ 'components-base-control__label__appendix' }
					>
						({ __( 'Optional', 'kubio' ) })
					</span>
				</BaseControl.VisualLabel>
				<div
					className={ classnames(
						'kubio-ai-contact-step-socials-wrapper'
					) }
				>
					{ value.map( ( { type, url } ) => (
						<SocialIcon
							key={ type }
							type={ type }
							onRemove={ onRemove }
							onChange={ onUpdate }
							url={ url }
						/>
					) ) }
					<DropdownMenu
						popoverProps={ {
							className:
								'kubio-ai-wizard__social-media__dropdown',
							placement: 'top',
							offset: 10,
						} }
						label={ __( 'Add social platform', 'kubio' ) }
						icon={ plus }
						toggleProps={ {
							iconSize: 20,
						} }
						controls={ remainingSocials.map(
							( { label, name, icon } ) => ( {
								title: label,
								icon,
								onClick: () => onAddIcon( name ),
							} )
						) }
					/>
				</div>
			</BaseControl>
		</div>
	);
};

export { ContactInfoStep };
