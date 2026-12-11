import {
	ControlNotice,
	GutentagSelectControl,
	TextareaControl,
	ToggleGroup,
} from '@kubio/controls';
import { KubioLoader, UpdateIcon } from '@kubio/icons';
import { BaseControl, Button } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { useEffect, useMemo, useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import { Icon } from '@wordpress/icons';
import classnames from 'classnames';
import _, { get } from 'lodash';
import { EnableIconvertMarketerPluginNotice } from './enable-iconvert-marketer-plugin-notice';

import { formTypeCallback, properties } from '../config';

import { installAndActivatePlugin, useKubioNotices } from '@kubio/core';

const { shortcodeControlType } = properties;

const ShortcodeControls = ( {
	dataHelper,
	isForPlaceholder = false,
	formListStore,
	useFormApi = _.noop,
	supportedPlugins = [],
	pluginSlug,
} ) => {
	const shortcode = {
		value: dataHelper.getAttribute( 'shortcode' ),
		onChange: ( newValue ) => {
			dataHelper.setAttribute( 'shortcode', newValue );
			if ( dataHelper.getAttribute( 'formId' ) ) {
				dataHelper.setAttribute( 'formId', '' );
			}
		},
	};

	const controlType = dataHelper.getContextProp( 'shortcodeControlType' );
	const setControlType = ( value ) => {
		dataHelper.setContextProp( 'shortcodeControlType', value );
	};
	const {
		getFormOptions,
		getLoading,
		getLabelsByType,
		getShortcodeTagByType,
	} = useSelect( ( select ) => {
		return select( formListStore );
	} );

	const [ processingPlugin, setProcessingPlugin ] = useState( false );
	const [ autoSelectForm, setAutoSelectForm ] = useState( false );
	const { retrieve: onRefreshFormList } = useFormApi();

	const formOptions = getFormOptions();
	const formLabelsByType = getLabelsByType();
	const shortcodeTagByType = getShortcodeTagByType();

	const formOptionsList = useMemo( () => {
		const formTypesOptions = Object.keys( formOptions ).map( ( type ) => {
			const items = get( formOptions, type, [] ).map( ( item ) => {
				return { ...item, value: String( item.value ) };
			} );
			return {
				label: get( formLabelsByType, type, type ),
				items,
				value: get( shortcodeTagByType, type, type ),
			};
		} );
		return formTypesOptions;
	}, [ formLabelsByType, formOptions, shortcodeTagByType ] );

	const isLoading = getLoading();

	const showShortcodeTextArea =
		controlType === shortcodeControlType.values.SHORTCODE;
	const showFormTypeDropdown =
		controlType === shortcodeControlType.values.FORM;

	const formIdValue = dataHelper.getAttribute( 'formId' );
	const onFormSelect = formTypeCallback( {
		options: formOptionsList,
		onChangeShortcode: ( newValue ) => {
			dataHelper.setAttribute( 'shortcode', newValue );
		},
		onChangeFormType: ( newValue ) => {
			dataHelper.setAttribute( 'formId', newValue );
		},
	} );

	const autoSelectFormAtMount = dataHelper.getProp( 'autoSelectFormAtMount' );
	const { createSuccessNotice } = useKubioNotices();
	/**
	 * This use effect is used to determine when the autoselect for contact form should start
	 */
	useEffect( () => {
		if ( ! autoSelectFormAtMount ) {
			return;
		}

		//If we want to auto select a contact form we need to be sure a plugin is installed
		async function onAutoInstallPlugin() {
			if ( formOptionsList.length === 0 ) {
				setProcessingPlugin( true );
				//if we have 0 forms we must check if a plugin is active first
				const pluginIsActive = await installAndActivateForm( {
					createSuccessNotice,
					pluginSlug,
				} );
				if ( ! pluginIsActive ) {
					return;
				}

				setProcessingPlugin( false );
				onRefreshFormList();
			}

			setAutoSelectForm( true );
		}

		onAutoInstallPlugin();
	}, [
		autoSelectFormAtMount,
		createSuccessNotice,
		formOptionsList.length,
		onRefreshFormList,
		pluginSlug,
	] );

	/**
	 * This useEffect is used to autoselect the first form when the previous useEffect decided a autoselect is needed
	 */
	useEffect( () => {
		if ( isLoading ) {
			return;
		}
		if ( autoSelectForm ) {
			setAutoSelectForm( false );
			dataHelper.setProp( 'autoSelectFormAtMount', false );
			const firstFormId = _.get( formOptionsList, '0.items.0.value' );
			if ( firstFormId ) {
				onFormSelect( firstFormId );
			}
		}
	}, [
		isLoading,
		autoSelectForm,
		dataHelper,
		onFormSelect,
		formOptionsList,
	] );

	const toggleLabel = ! isForPlaceholder
		? __( 'Add form', 'kubio' )
		: undefined;

	return (
		<>
			<ToggleGroup
				label={ toggleLabel }
				options={ shortcodeControlType.options }
				value={ controlType }
				onChange={ setControlType }
			/>

			{ showFormTypeDropdown && (
				<>
					<FormControl
						isForPlaceholder={ isForPlaceholder }
						value={ formIdValue }
						onChange={ onFormSelect }
						supportedPlugins={ supportedPlugins }
						options={ formOptionsList }
						isLoading={ isLoading }
						processingPlugin={ processingPlugin }
						onRefreshFormList={ onRefreshFormList }
					/>
				</>
			) }
			{ showShortcodeTextArea && (
				<ShortcodeTextAreaControl
					{ ...shortcode }
					isForPlaceholder={ isForPlaceholder }
				/>
			) }

			{ shortcode?.value && (
				<EnableIconvertMarketerPluginNotice
					shortcode={ shortcode?.value }
				/>
			) }
		</>
	);
};

function ShortcodeTextAreaControl( { isForPlaceholder, ...props } ) {
	const Control = isForPlaceholder
		? ShortcodeCanvasTextAreaControl
		: ShortcodePanelTextAreaControl;

	return (
		<Control
			rows={ 2 }
			placeholder={ __( '[Insert shortcode here]', 'kubio' ) }
			{ ...props }
		/>
	);
}

function ShortcodePanelTextAreaControl( props ) {
	return <TextareaControl { ...props } />;
}

function ShortcodeCanvasTextAreaControl( { ...props } ) {
	const { value, onChange } = props;
	const [ internalShortcode, setInternalShortcode ] = useState( value );

	useEffect( () => {
		setInternalShortcode( value );
	}, [ value ] );

	const onUpdateShortcode = () => {
		onChange( internalShortcode );
	};

	return (
		<>
			<TextareaControl
				{ ...props }
				value={ internalShortcode }
				onChange={ setInternalShortcode }
				className={ 'kubio-ui-reset' }
			/>

			<BaseControl>
				<Button onClick={ onUpdateShortcode } isPrimary>
					{ __( 'Use shortcode', 'kubio' ) }
				</Button>
			</BaseControl>
		</>
	);
}

function FormControl( { ...props } ) {
	const {
		options,
		isForPlaceholder,
		supportedPlugins,
		isLoading,
		processingPlugin = false,
		onRefreshFormList,
	} = props;
	const noFormsInList = options.length === 0;
	const [ internalLoading, setInternalLoading ] = useState( false );
	const Control = isForPlaceholder ? CanvasFormControl : PanelFormControl;
	const onUpdateFormList = () => {
		setInternalLoading( true );
		onRefreshFormList();
	};

	useEffect( () => {
		if ( isLoading !== internalLoading ) {
			setInternalLoading( isLoading );
		}
	}, [ internalLoading, isLoading ] );

	return (
		<div
			className={ classnames( 'kubio-block-placeholder-form__controls', {
				'kubio-block-placeholder-form__controls--sidebar':
					! isForPlaceholder,
			} ) }
		>
			{ isLoading && <LoadingContent /> }
			{ ! isLoading && processingPlugin && <LoadingPlugins /> }
			{ ! isLoading && ! processingPlugin && (
				<>
					{ noFormsInList && (
						<EmptyDropDownNotice
							supportedPlugins={ supportedPlugins }
						/>
					) }
					{ ! noFormsInList && (
						<Control
							placeholder={ __( 'Select a form', 'kubio' ) }
							onReset={ onUpdateFormList }
							disabled={ internalLoading }
							{ ...props }
						/>
					) }

					{ noFormsInList && (
						<BaseControl>
							<Button
								onClick={ onUpdateFormList }
								isPrimary
								disabled={ internalLoading }
								className="w-100 justify-content-center kubio-form-shortcode-controls__loading-button"
							>
								<span>
									{ __( 'Refresh form list', 'kubio' ) }
								</span>
							</Button>
						</BaseControl>
					) }
				</>
			) }
		</div>
	);
}

function LoadingContent() {
	return (
		<div className="kubio-block-placeholder-form__controls__kubio-loader">
			<Icon icon={ KubioLoader } />
			<span className="kubio-block-placeholder-form__controls__kubio-loader__text">
				{ __( 'Loading forms…', 'kubio' ) }
			</span>
		</div>
	);
}

function LoadingPlugins() {
	return (
		<div className="kubio-block-placeholder-form__controls__kubio-loader">
			<Icon icon={ KubioLoader } />
			<span className="kubio-block-placeholder-form__controls__kubio-loader__text">
				{ __(
					'Installing and/or activating required plugin…',
					'kubio'
				) }
			</span>
		</div>
	);
}

function PanelFormControl( { ...props } ) {
	return (
		<GutentagSelectControl
			{ ...props }
			allowReset={ true }
			resetIcon={ UpdateIcon }
			resetLabel={ __( 'Refresh form list', 'kubio' ) }
		/>
	);
}

function CanvasFormControl( { ...props } ) {
	const { value, onChange, options, onReset, disabled = false } = props;
	const [ internalForm, setInternalForm ] = useState( value );
	useEffect( () => {
		setInternalForm( ( currentValue ) => {
			if ( currentValue !== value ) {
				return value;
			}
			return currentValue;
		} );
	}, [ value ] );

	const onFormUpdate = () => {
		if ( internalForm === 'custom' || ! internalForm ) {
			return;
		}
		onChange( internalForm );
	};

	return (
		<>
			<GutentagSelectControl
				{ ...props }
				options={ options }
				value={ internalForm }
				onChange={ setInternalForm }
				onReset={ onReset }
				allowReset={ true }
				resetIcon={ UpdateIcon }
				resetLabel={ __( 'Refresh form list', 'kubio' ) }
			/>
			<BaseControl>
				<Button
					onClick={ onFormUpdate }
					isPrimary
					disabled={ disabled || ! internalForm }
				>
					{ __( 'Use Form', 'kubio' ) }
				</Button>
			</BaseControl>
		</>
	);
}

function EmptyDropDownNotice( { supportedPlugins } ) {
	const getPluginUrl = ( keyWords ) => {
		try {
			// eslint-disable-next-line camelcase
			const { admin_url } = window.kubioUtilsData;
			// eslint-disable-next-line camelcase
			const pluginPageUrl = new URL( `${ admin_url }plugin-install.php` );
			const params = pluginPageUrl.searchParams;
			params.append( 's', keyWords );
			params.append( 'tab', 'search' );
			params.append( 'type', 'term' );
			return pluginPageUrl.toString();
		} catch ( e ) {
			return '#';
		}
	};

	//links are disabled on canvas, we need to use js to redirect
	const onLinkClick = ( item ) => {
		const pluginUrl = getPluginUrl( item.value );
		if ( pluginUrl ) {
			window.open( pluginUrl, '_blank' ).focus();
		}
	};

	return (
		<ControlNotice
			content={
				<span className={ 'h-form-placeholder__notice' }>
					<b>{ __( 'No forms detected.', 'kubio' ) }</b>
					&nbsp;
					<span>
						{ __(
							'You can use forms from the following plugins:',
							'kubio'
						) }
					</span>
					{ supportedPlugins.map( ( item, index ) => {
						return (
							<span key={ item.value }>
								<a
									onClick={ ( e ) => {
										e.preventDefault();
										e.stopPropagation();
										onLinkClick( item );
									} }
									href={ getPluginUrl( item.value ) }
									target="_blank"
									rel="noreferrer"
								>
									{ item.label }
								</a>
								{ index !== supportedPlugins.length - 1 && (
									<span>,&nbsp;</span>
								) }
							</span>
						);
					} ) }
				</span>
			}
		/>
	);
}

const prevResultBySlug = {};
const pendingInstallBySlug = {};
let pendingPromise;
//only call this api one time per page because if the previous request was a success a second one will do nothing, and if
//it's an error the second one will also be an error.
const installAndActivateForm = async ( {
	createSuccessNotice = _.noop,
	pluginSlug = 'contact-form-7',
} = {} ) => {
	if ( pendingPromise ) {
		await pendingPromise; // await for previous function call
		pendingPromise = null;
	}

	if (
		prevResultBySlug[ pluginSlug ] ||
		pendingInstallBySlug[ pluginSlug ]
	) {
		return prevResultBySlug[ pluginSlug ];
	}
	pendingInstallBySlug[ pluginSlug ] = true;
	try {
		//For some reason when you activate the contact form using this no contact form is created by default. If you activate
		//the plugin manually it is.
		pendingPromise = installAndActivatePlugin( pluginSlug );
		await pendingPromise;
		prevResultBySlug[ pluginSlug ] = true;
		createSuccessNotice(
			sprintf(
				// translators: %s: plugin name
				__( '%s plugin was successfully installed', 'kubio' ),
				pluginSlug
					.split( '-' )
					.map(
						( word ) => word[ 0 ].toUpperCase() + word.slice( 1 )
					)
					.join( ' ' )
			)
		);
	} catch ( e ) {
		prevResultBySlug[ pluginSlug ] = false;
	}
	pendingInstallBySlug[ pluginSlug ] = false;
	return prevResultBySlug[ pluginSlug ];
};

export { ShortcodeControls };
