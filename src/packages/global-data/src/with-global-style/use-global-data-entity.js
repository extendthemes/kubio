import { STORE_KEY } from '@kubio/constants';
import { isKubioEditor } from '@kubio/core';
import { useDispatch, useSelect } from '@wordpress/data';
import { useCallback, useMemo } from '@wordpress/element';
import _, { each, get, set } from 'lodash';
import isEqual from 'react-fast-compare';

const useGlobalDataEntityRecord = () => {
	const {
		entityId,
		entityType,
		defaultSettings,
		initialDefaultSettings,
		content,
		currentUserCanEditGlobalData,
		getEditedEntityRecord,
		isEntityLoaded,
	} = useSelect( ( select ) => {
		const { getSettings } = select( 'core/block-editor' );
		const {
			getCurrentTheme,
			getEditedEntityRecord: getEditedRecord,
			getEntityRecord,
			canUserEditEntityRecord,
		} = select( 'core' );
		const editorSettings = select( 'core/editor' )?.getEditorSettings();

		const { getEditedPostType, getEditedPostId } =
			select( STORE_KEY ) || {};

		const settings = {
			...( editorSettings || {} ),
			...getSettings(),
		};

		const {
			kubioGlobalStyleEntityId: _entityId,
			kubioGlobalStyleEntityType: _entityType,
			kubioGlobalStyleDefaults: _defaultSettings,
			kubioInitialGlobalStyleDefaults: _initialDefaultSettings,
		} = settings || window.kubioEditSiteSettings || {};

		const canEditGlobalData =
			canUserEditEntityRecord( 'postType', _entityType, _entityId ) ||
			false;

		const entity =
			canEditGlobalData && _entityType && _entityId
				? getEditedRecord( 'postType', _entityType, _entityId )
				: null;

		const entityContent = entity?.content || '';

		return {
			content: entityContent,
			defaultSettings: _defaultSettings,
			initialDefaultSettings: _initialDefaultSettings,
			entityId: _entityId,
			entityType: _entityType,
			currentUserCanEditGlobalData: canEditGlobalData,
			getEditedEntityRecord: getEditedRecord,
			isEntityLoaded: !! entity,
		};
	}, [] );

	const globalData = useMemo( () => {
		if ( ! currentUserCanEditGlobalData ) {
			return defaultSettings;
		}
		try {
			return JSON.parse( content || '{}' );
		} catch ( e ) {
			return {};
		}
	}, [ content, currentUserCanEditGlobalData ] );

	const { editEntityRecord } = useDispatch( 'core' );

	const updateValues = useCallback(
		( valueMap ) => {
			const allowedOptionsOutsideKubioEditor = [ 'menuLocations' ];
			if ( ! isEntityLoaded ) {
				return;
			}
			if ( ! isKubioEditor() ) {
				//if any changes to the global data outside the allowed properties are detected stop the save.
				//For some time all the changes were disabled in the default because of this https://mantis.iconvert.pro/view.php?id=43302.
				//But to be safe instead of a blacklist aproach i went with a white list aproach to only allow what we need to change
				if (
					Object.keys( valueMap ).some(
						( path ) =>
							! allowedOptionsOutsideKubioEditor.includes( path )
					)
				) {
					return;
				}
			}

			let nextGlobalData = defaultSettings;
			let currentContent;
			try {
				currentContent =
					getEditedEntityRecord( 'postType', entityType, entityId )
						?.content || '';
				nextGlobalData = JSON.parse( currentContent );
			} catch ( e ) {
				nextGlobalData = defaultSettings;
			}
			let hasChanges = false;
			each( valueMap, ( value, path ) => {
				//https://mantis.iconvert.pro/view.php?id=56977
				//To not break the general flow check for the individual issue
				if (
					path === 'fonts.google' &&
					isEqual( value, _.get( nextGlobalData, path ) )
				) {
					return;
				}
				hasChanges = true;
				nextGlobalData = set( nextGlobalData, path, value );
			} );

			try {
				if ( hasChanges ) {
					return editEntityRecord( 'postType', entityType, entityId, {
						content: JSON.stringify( nextGlobalData ),
						title: 'Kubio Globals',
					} );
				}
			} catch ( e ) {
				// eslint-disable-next-line no-console
				console.error( e );
			}
		},
		[ isEntityLoaded ]
	);

	return useMemo( () => {
		if ( ! entityType || ! entityId ) {
			return null;
		}

		if ( ! content && currentUserCanEditGlobalData ) {
			return null;
		}

		return {
			entityId,
			entityType,
			defaultSettings,
			initialDefaultSettings,
			content,
			globalData,
			updateValues,
		};
	}, [
		entityId,
		entityType,
		defaultSettings,
		initialDefaultSettings,
		content,
		currentUserCanEditGlobalData,
		updateValues,
	] );
};

export { useGlobalDataEntityRecord };
