import { __ } from '@wordpress/i18n';

import { NoticeActionComponent } from './notice-action-component';
import { NoticeText } from '../../../disabled-notice';
import { memo, useMemo } from '@wordpress/element';
import { useThirdPartyUrl, useSiteUrl } from './utils';

const useDisableNotFoundTemplate = ( {
	templateSlug,
	selectedDemoPart = {},
} ) => {
	const { type, slug: selectedDemoPartSlug } = selectedDemoPart;
	let isDisabled = false;

	const isNotFoundPage = templateSlug === '404';
	const isNotFoundDemoPart =
		type === 'template' && selectedDemoPartSlug === '404';

	isDisabled = isNotFoundDemoPart && ! isNotFoundPage;
	return {
		type: '404',
		noticeText: NotFoundNoticeText,
		isDisabled,
		isCurrentPageTemplate: isNotFoundPage,
		isSelectedDemoPart: isNotFoundDemoPart,
	};
};

const NotFoundNoticeText = memo( ( props ) => {
	const siteUrl = useSiteUrl();
	const targetUrl = `${ siteUrl }page-no-found`;
	const thirdPartyUrl = useThirdPartyUrl( targetUrl );
	return (
		<NoticeText
			description={ __(
				'This content can be imported only on the 404 template',
				'kubio'
			) }
			actionLabel={ __( 'Switch to the 404 template', 'kubio' ) }
			templateSlug={ '404' }
			thirdPartyUrl={ thirdPartyUrl }
			NoticeActionComponent={ NoticeActionComponent }
			{ ...props }
		/>
	);
} );

export { useDisableNotFoundTemplate };
