import { __ } from '@wordpress/i18n';
import { NoticeActionComponent } from './notice-action-component';
import { NoticeText } from '../../../disabled-notice';
import { memo, useMemo } from '@wordpress/element';
import { useThirdPartyUrl, useSiteUrl } from './utils';

const useDisableSearchTemplate = ( {
	templateSlug,
	selectedDemoPart = {},
} ) => {
	const { type, slug: selectedDemoPartSlug } = selectedDemoPart;
	let isDisabled = false;

	const isSearchPage = templateSlug === 'search';
	const isSearchDemoPart =
		type === 'template' && selectedDemoPartSlug === 'search';

	isDisabled = isSearchDemoPart && ! isSearchPage;
	return {
		type: 'search',
		noticeText: SearchNoticeText,
		isDisabled,
		isCurrentPageTemplate: isSearchPage,
		isSelectedDemoPart: isSearchDemoPart,
	};
};

const SearchNoticeText = memo( ( props ) => {
	const siteUrl = useSiteUrl();
	const targetUrl = `${ siteUrl }?s=search-page`;
	const thirdPartyUrl = useThirdPartyUrl( targetUrl );
	return (
		<NoticeText
			description={ __(
				'This content can be imported only on the search template',
				'kubio'
			) }
			actionLabel={ __( 'Switch to the search template', 'kubio' ) }
			templateSlug={ 'search' }
			thirdPartyUrl={ thirdPartyUrl }
			NoticeActionComponent={ NoticeActionComponent }
			{ ...props }
		/>
	);
} );

export { useDisableSearchTemplate };
