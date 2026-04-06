import { isGuestAiGeneratedSitesEditor } from './utils';
import { GuestAiGeneratedSitesEditorInner } from './editor';
import { useSelect } from '@wordpress/data';
import _ from 'lodash';

//Used to editor sites generated using the onboarding ai flow
const GuestAiGeneratedSitesEditor = () => {
	const { isFrontPage } = useSelect( ( select ) => {
		const { getIsFrontPage = _.noop, getPage = _.noop } =
			select( 'kubio/edit-site' ) || {};
		const page = getPage();
		const isPage = _.get( page, 'context.postType' ) === 'page';
		const isFrontPage = getIsFrontPage() && isPage;
		return { isFrontPage };
	}, [] );
	if ( ! isGuestAiGeneratedSitesEditor || ! isFrontPage ) {
		return <></>;
	}

	return <GuestAiGeneratedSitesEditorInner />;
};

export { GuestAiGeneratedSitesEditor };
