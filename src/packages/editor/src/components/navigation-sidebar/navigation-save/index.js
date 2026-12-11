/**
 * External dependencies
 */
import { Button, Icon } from '@wordpress/components';
/**
 * WordPress dependencies
 */
import { useRegistry, useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import { some } from 'lodash';
import { Circle, Path, SVG } from '@wordpress/primitives';
import { check } from '@wordpress/icons';

/**
 * Internal dependencies
 */
import { saveAllEntities } from './save-all-entities';

// saving: a ring with one turning arc ( like the core Spinner ), spun by navigation-panel-frame/style.scss
const savingIcon = (
	<SVG xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
		<Circle
			cx="12"
			cy="12"
			r="8"
			fill="none"
			stroke="currentColor"
			strokeOpacity="0.3"
			strokeWidth="2"
		/>
		<Path
			d="M12 4a8 8 0 0 1 8 8"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
		/>
	</SVG>
);

export const NavigationSaveButton = () => {
	const registry = useRegistry();

	const { isSaving: isSavingPublish, isDirty } = useSelect( ( select ) => {
		const { __experimentalGetDirtyEntityRecords, isSavingEntityRecord } =
			select( 'core' );
		const dirtyEntityRecords = __experimentalGetDirtyEntityRecords();

		return {
			isDirty: dirtyEntityRecords.length > 0,
			isSaving: some( dirtyEntityRecords, ( record ) =>
				isSavingEntityRecord( record.kind, record.name, record.key )
			),
		};
	} );

	const disabled = ! isDirty || isSavingPublish;
	const saveButtonLabel = isSavingPublish
		? __( 'Saving…', 'kubio' )
		: __( 'Save', 'kubio' );

	const onSave = () => saveAllEntities( registry );

	return (
		<Button
			isPrimary={ isDirty }
			className="kubio-navigation-button kubio-navigation-save-button icon-and-text"
			aria-disabled={ disabled }
			disabled={ disabled }
			isBusy={ isSavingPublish }
			onClick={ disabled ? undefined : onSave }
		>
			<Icon size="30" icon={ isSavingPublish ? savingIcon : check } />
			<span>{ saveButtonLabel }</span>
		</Button>
	);
};
