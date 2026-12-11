/**
 * WordPress dependencies
 */
import { store as coreStore } from '@wordpress/core-data';

/**
 * Saves every edited entity record: the Save button in the navigation sidebar, and ⌘S / Ctrl+S ( user, 2026-12-02: no
 * save panel on the shortcut ). Read when called: nothing subscribes to the store.
 *
 * @param {Object} registry The data registry ( useRegistry() ).
 */
export function saveAllEntities( registry ) {
	const { __experimentalGetDirtyEntityRecords, isSavingEntityRecord } =
		registry.select( coreStore );
	const dirtyEntityRecords = __experimentalGetDirtyEntityRecords();

	if (
		! dirtyEntityRecords.length ||
		dirtyEntityRecords.some( ( record ) =>
			isSavingEntityRecord( record.kind, record.name, record.key )
		)
	) {
		return;
	}

	// the site settings are one record, saved once with all their edits
	const { saveEditedEntityRecord } = registry.dispatch( coreStore );
	dirtyEntityRecords.forEach( ( { kind, name, key } ) => {
		saveEditedEntityRecord( kind, name, key );
	} );
}
