import { useState } from '@wordpress/element';

import {
	installAndActivatePlugin,
	activatePlugin,
	useKubioNotices,
} from '@kubio/core';
import { Log } from '@kubio/log';
import apiFetch from '@wordpress/api-fetch';
import { dispatch, useDispatch, useSelect } from '@wordpress/data';
import { __, sprintf } from '@wordpress/i18n';
import { store as preferencesStore } from '@wordpress/preferences';
import { addQueryArgs } from '@wordpress/url';
import _ from 'lodash';
import { getPluginLabelBySlug, linkTypeValues } from '../config';
import { usePluginData } from './utils';
import domReady from '@wordpress/dom-ready';
import { sleep } from '@kubio/utils';

export const defaultSettingsBaseURL =
	'kubio/v1/get-recommendation-default-settings';

const fetchedByPath = {};
const initedByPath = {};
const useGenericPlugin = ( {
	pluginPath,
	listApiPath,
	initApiPath,
	pluginSlug,
	onCustomInitFunc,
	proSlugForActivation,
} ) => {
	const [ isInstallingPlugin, setIsInstallingPlugin ] = useState( false );
	const [ isFetchingPluginData, setIsFetchingPluginData ] = useState( false );
	const { createSuccessNotice, createErrorNotice } = useKubioNotices();
	const {
		itemsList,
		pluginIsActive,
		pluginIsInstalled,
		inited,
		onSetPluginItemsList,
		onSetPluginInited,
		onSetPluginInstalled,
		onSetPluginDefaultData,
	} = usePluginData( pluginPath );

	const fetchItemsList = async () => {
		if ( ! _.isEmpty( itemsList ) ) {
			return itemsList;
		}
		if ( fetchedByPath[ pluginPath ] ) {
			return itemsList;
		}

		fetchedByPath[ pluginPath ] = true;

		if ( isFetchingPluginData ) {
			return itemsList;
		}

		setIsFetchingPluginData( true );
		try {
			const data = await apiFetch( {
				path: addQueryArgs( listApiPath ),
			} );

			const items = data?.data || [];

			onSetPluginItemsList( items );
			setIsFetchingPluginData( false );
			return items;
		} catch ( e ) {
			Log.error( e );
		} finally {
			setIsFetchingPluginData( false );
		}
	};

	const onInstallPlugin = async () => {
		if ( pluginIsActive ) {
			return true;
		}
		let installSuccessFully;
		//if a pro slug for activation is supplied try to only activate the pro plugin.
		//if the pro slug is given then it means the plugin is already installed
		if ( ! proSlugForActivation ) {
			installSuccessFully = await installAndActivatePlugin( pluginSlug );
		} else {
			installSuccessFully = await activatePlugin( proSlugForActivation );
		}

		if ( installSuccessFully ) {
			createSuccessNotice(
				sprintf(
					// translators: %s is the plugin label
					__( 'Installed plugin: "%s"', 'kubio' ),
					getPluginLabelBySlug( pluginSlug )
				)
			);

			try {
				const defaultData = await apiFetch( {
					path: addQueryArgs( defaultSettingsBaseURL, {
						plugin: pluginSlug,
					} ),
				} );

				if ( ! defaultData.ok ) {
					throw new Error(
						`Failed to fetch default data for plugin: ${ pluginSlug }`
					);
				}

				const defaultDataJson = await defaultData.json();
				onSetPluginDefaultData( defaultDataJson );
			} catch ( e ) {
				onSetPluginDefaultData( {} );
			}
		} else {
			createErrorNotice(
				sprintf(
					// translators: %s is the plugin label
					__( 'Plugin "%s" could not be activated', 'kubio' ),
					getPluginLabelBySlug( pluginSlug )
				)
			);

			return false;
		}

		onSetPluginInstalled();
		return true;
	};

	const onInitPluginAndGetItems = async ( { initParams } = {} ) => {
		if ( initedByPath[ pluginPath ] ) {
			return await fetchItemsList();
		}
		initedByPath[ pluginPath ] = true;
		if ( onCustomInitFunc ) {
			return onCustomInitFunc?.( {
				onCustomInitFunc,
				inited,
				onSetPluginInited,
				createSuccessNotice,
				createErrorNotice,
				initApiPath,
				fetchItemsList,
			} );
		}

		if ( inited ) {
			return await fetchItemsList();
		}
		setIsFetchingPluginData( true );

		try {
			const data = await apiFetch( {
				path: addQueryArgs( initApiPath ),
				method: 'POST',
				data: initParams,
			} );

			const items = data?.data;
			if ( ! Array.isArray( items ) || ! items?.length ) {
				return [];
			}

			onSetPluginInited( items );
			createSuccessNotice(
				sprintf(
					// translators: %s is the plugin label
					__( 'Setup for plugin: "%s" is complete!', 'kubio' ),
					getPluginLabelBySlug( pluginSlug )
				)
			);
			setIsFetchingPluginData( false );
			return items;
		} catch ( e ) {
			Log.error( e );
			createErrorNotice(
				sprintf(
					// translators: %s is the plugin label
					__(
						'Encountered an error while doing initial setup for the plugin: "%s"',
						'kubio'
					),
					getPluginLabelBySlug( pluginSlug )
				)
			);
			setIsFetchingPluginData( false );
			return [];
		}
	};
	const onInstallAndInitIfNeededAndFetchItems = async ( {
		initParams,
	} = {} ) => {
		if ( ! pluginIsActive ) {
			setIsInstallingPlugin( true );
		}
		const pluginInstalled = await onInstallPlugin();
		if ( ! pluginInstalled ) {
			setIsInstallingPlugin( false );
			return false;
		}
		const items = await onInitPluginAndGetItems( { initParams } );
		setIsInstallingPlugin( false );
		return items || [];
	};
	return {
		itemsList,
		isInstallingPlugin,
		isFetchingPluginData,
		pluginIsActive,
		pluginIsInstalled,
		inited,
		onInstallAndInitIfNeededAndFetchItems,
		fetchItemsList,
		onInstallPlugin,
		onSetPluginInited,
		pluginSlug,
		setIsInstallingPlugin,
	};
};

export { useGenericPlugin };

domReady( () => {
	const defaultValue = {
		show: true,
	};

	Object.values( linkTypeValues ).forEach( ( type ) => {
		defaultValue[ `import-${ type }` ] = true;
	} );

	dispatch( preferencesStore ).setDefaults(
		'kubio/button-actions-options',
		defaultValue
	);
} );

export const useShowButtonActionOptions = () => {
	const opened = useSelect( ( select ) => {
		let value = select( preferencesStore ).get(
			'kubio/button-actions-options',
			'show'
		);

		if ( value === undefined ) {
			value = true; // default value
		}
		return value;
	}, [] );

	const { set } = useDispatch( preferencesStore );

	const setShowActionsPickerOpen = ( value ) => {
		if ( value === opened ) {
			// If the value is the same, no need to update
			return;
		}

		set( 'kubio/button-actions-options', 'show', value );
	};

	return [ opened, setShowActionsPickerOpen ];
};

export const useShouldImportDefaults = () => {
	const shouldImport = useSelect( ( select ) => {
		const getValue = ( type ) => {
			let value = select( preferencesStore ).get(
				'kubio/button-actions-options',
				`import-${ type }`
			);

			if ( value === undefined ) {
				value = true; // default value
			}
			return value;
		};

		const result = {};

		Object.values( linkTypeValues ).forEach( ( type ) => {
			result[ type ] = getValue( type );
		} );

		return result;
	}, [] );

	const { set } = useDispatch( preferencesStore );

	const setImportDefaults = ( type, value ) => {
		set( 'kubio/button-actions-options', `import-${ type }`, value );
	};

	return {
		values: shouldImport,
		setImportDefaults,
	};
};
