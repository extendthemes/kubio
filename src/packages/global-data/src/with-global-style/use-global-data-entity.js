import { isKubioEditor } from '@kubio/core';
import { useGlobalSessionProp } from '@kubio/editor-data';
import { useDispatch, useSelect } from '@wordpress/data';
import { useCallback, useEffect, useMemo } from '@wordpress/element';
import _, { each, isEmpty, set } from 'lodash';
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
		const { getEditedEntityRecord: getEditedRecord, canUser } =
			select( 'core' );
		const editorSettings = select( 'core/editor' )?.getEditorSettings();

		const settings = {
			...( window.kubioEditSiteSettings || {} ),
			...( editorSettings || {} ),
			...getSettings(),
		};

		const {
			kubioGlobalStyleEntityId: _entityId,
			kubioGlobalStyleEntityType: _entityType,
			kubioGlobalStyleDefaults: _defaultSettings,
			kubioInitialGlobalStyleDefaults: _initialDefaultSettings,
		} = settings;

		const canEditGlobalData =
			( _entityType &&
				_entityId &&
				canUser( 'update', {
					kind: 'postType',
					name: _entityType,
					id: _entityId,
				} ) ) ||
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
			currentUserCanEditGlobalData: canEditGlobalData && isKubioEditor(),
			getEditedEntityRecord: getEditedRecord,
			isEntityLoaded: !! entity,
		};
	}, [] );

	const [ globalData, setGlobalData ] = useGlobalSessionProp(
		'kubioGlobalDataInstance',
		{}
	);

	useEffect( () => {
		if ( isEmpty( globalData ) ) {
			setGlobalData( defaultSettings );
			return;
		}

		if ( ! currentUserCanEditGlobalData || ! content ) {
			return;
		}

		let data = {};
		try {
			data = JSON.parse( content );
		} catch ( e ) {
			data = {};
		}
		if ( isEqual( data, globalData ) ) {
			return;
		}

		if ( currentUserCanEditGlobalData ) {
			setGlobalData( data );
		}
	}, [
		content,
		currentUserCanEditGlobalData,
		defaultSettings,
		globalData,
		setGlobalData,
	] );

	const { editEntityRecord } = useDispatch( 'core' );

	const updateValues = useCallback(
		( valueMap ) => {
			if ( ! isEntityLoaded ) {
				return;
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
					if ( currentUserCanEditGlobalData ) {
						return editEntityRecord(
							'postType',
							entityType,
							entityId,
							{
								content: JSON.stringify( nextGlobalData ),
								title: 'Kubio Globals',
							}
						);
					}
					setGlobalData( nextGlobalData );
				}
			} catch ( e ) {
				// eslint-disable-next-line no-console
				console.error( e );
			}
		},
		[
			currentUserCanEditGlobalData,
			defaultSettings,
			editEntityRecord,
			entityId,
			entityType,
			getEditedEntityRecord,
			isEntityLoaded,
			setGlobalData,
		]
	);

	return useMemo( () => {
		if ( ! entityType || ! entityId ) {
			return null;
		}

		// the globals post still loading ( or the edit permission just resolved ): the defaults stay, they are the saved
		// globals as PHP printed them. A null here emptied every global for a moment on the editor load ( colors, fonts,
		// the global style rendered empty then full again, and the top level blocks lost their global style wrapper );
		// updateValues waits for the post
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
