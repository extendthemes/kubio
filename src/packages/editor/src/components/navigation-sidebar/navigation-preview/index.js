import { Button, Icon } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import { seen } from '@wordpress/icons';
import { addQueryArgs } from '@wordpress/url';
import { usePrepareChangeset } from '../../header/preview-options/use-prepare-changeset';
import { useChangesetPost } from '../../header/preview-options/use-changest-post';
import { STORE_KEY } from '@kubio/constants';
import { openPreviewWindow } from '../../header/preview-options/preview-window';
import { generateId } from '@kubio/utils';
import _ from 'lodash';

export const NavigationPreviewButton = () => {
	const { isDirty } = useSelect( ( select ) => {
		const { __experimentalGetDirtyEntityRecords } = select( 'core' );
		const dirtyEntityRecords = __experimentalGetDirtyEntityRecords();

		return {
			isDirty: dirtyEntityRecords.length > 0,
		};
	} );

	const prepareChangeset = usePrepareChangeset();
	const { saveChangeset } = useChangesetPost();
	const { currentPageURL, siteUrl } = useSelect( ( select ) => {
		const { getPage, getEditedPostType, getSettings } = select( STORE_KEY );
		const page = getPage();
		const link = _.get( page, 'link' );
		const path = _.get( page, 'path' );
		const url = link ? link : path;

		return {
			// a template part has no page of its own
			currentPageURL:
				getEditedPostType() === 'wp_template_part'
					? ''
					: ( url ?? '' ).replace( /\/$/, '' ),
			siteUrl: getSettings()?.siteUrl,
		};
	}, [] );

	// always on ( user, 2026-11-18 ), with or without unsaved changes: a template part or a template opened on its
	// own ( no page ) previews the home page, its unsaved changes come with the changeset like a page's
	const previewURL =
		currentPageURL || ( siteUrl ?? '/' ).replace( /\/$/, '' ) || '/';

	const preparePreview = async ( {} ) => {
		const window = openPreviewWindow();
		let uuid = 'saved';
		const random = `${ generateId() }-${ generateId() }`;

		if ( isDirty ) {
			const data = await prepareChangeset();
			uuid = await saveChangeset( data );
		}

		window.location = addQueryArgs( previewURL, {
			'kubio-preview': uuid,
			'kubio-random': random,
		} );
	};

	return (
		<Button
			onClick={ preparePreview }
			label={
				currentPageURL
					? __( 'Preview', 'kubio' )
					: __( 'Preview on the home page', 'kubio' )
			}
			className="kubio-navigation-button kubio-navigation-preview-button"
		>
			<Icon size="30" icon={ seen } />
		</Button>
	);
};
