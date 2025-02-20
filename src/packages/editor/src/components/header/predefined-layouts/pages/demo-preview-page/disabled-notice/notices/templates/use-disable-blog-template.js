import { __ } from '@wordpress/i18n';
import { blogTemplatesSlugs } from '../../../../../config';
import { NoticeActionComponent } from './notice-action-component';
import { NoticeText } from '../../../disabled-notice';
import { memo, useMemo } from '@wordpress/element';
import _ from 'lodash';
import { useSelect } from '@wordpress/data';
import { useThirdPartyUrl } from './utils';

const useDisableBlogTemplate = ( { templateSlug, selectedDemoPart = {} } ) => {
	const { type, slug: selectedDemoPartSlug } = selectedDemoPart;
	let isBlogTemplateButCurrentPageIsNotBlog = false;

	const isBlogDemoPart =
		type === 'template' &&
		blogTemplatesSlugs?.includes( selectedDemoPartSlug );

	const isBlogPage = blogTemplatesSlugs.includes( templateSlug );

	isBlogTemplateButCurrentPageIsNotBlog = isBlogDemoPart && ! isBlogPage;
	return {
		type: 'blog',
		noticeText: BlogNoticeText,
		isDisabled: isBlogTemplateButCurrentPageIsNotBlog,
		isCurrentPageTemplate: isBlogPage,
		isSelectedDemoPart: isBlogDemoPart,
	};
};

const BlogNoticeText = memo( ( props ) => {
	const { blogLink } = useSelect( ( select ) => {
		const { getEditedEntityRecord } = select( 'core' );
		const { getSettings = _.noop } = select( 'kubio/edit-site' );
		const siteData = getEditedEntityRecord( 'root', 'site' );
		const showPageOnFront = siteData?.show_on_front === 'page';

		let blogLink;
		if ( showPageOnFront ) {
			const pageIdForBlog = parseInt( siteData?.page_for_posts );
			const blogPage = getEditedEntityRecord(
				'postType',
				'page',
				pageIdForBlog
			);
			blogLink = _.get( blogPage, 'link', null );
		} else {
			const { siteUrl } = getSettings() || {};
			blogLink = siteUrl;
		}

		return {
			blogLink,
		};
	}, [] );

	const thirdPartyUrl = useThirdPartyUrl( blogLink );

	return (
		<NoticeText
			description={ __(
				'This content can be imported only on the blog template',
				'kubio'
			) }
			actionLabel={ __( 'Switch to the blog template', 'kubio' ) }
			templateSlug={ blogTemplatesSlugs }
			NoticeActionComponent={ NoticeActionComponent }
			thirdPartyUrl={ thirdPartyUrl }
			{ ...props }
		/>
	);
} );

export { useDisableBlogTemplate };
