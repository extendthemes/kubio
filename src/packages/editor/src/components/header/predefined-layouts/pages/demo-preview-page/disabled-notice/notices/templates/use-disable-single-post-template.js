import { __ } from '@wordpress/i18n';
import { blogPostTemplatesSlugs } from '../../../../../config';
import { NoticeActionComponent } from './notice-action-component';
import { NoticeText } from '../../../disabled-notice';
import { memo, useMemo } from '@wordpress/element';
import { useSelect } from '@wordpress/data';
import _ from 'lodash';
import { useThirdPartyUrl } from './utils';
import { SingleNoticeActionComponent } from './single/single-notice-action-component';

const useDisableSinglePostTemplate = ( {
	templateSlug,
	selectedDemoPart = {},
} ) => {
	const { type, slug: selectedDemoPartSlug } = selectedDemoPart;
	let isBlogPostTemplateButCurrentPageIsNotBlog = false;

	const isBlogPostDemoPart =
		type === 'template' &&
		blogPostTemplatesSlugs?.includes( selectedDemoPartSlug );
	const isBlogPostPage = blogPostTemplatesSlugs.includes( templateSlug );

	isBlogPostTemplateButCurrentPageIsNotBlog =
		isBlogPostDemoPart && ! isBlogPostPage;
	return {
		type: 'single',
		noticeText: SingleNoticeText,
		isDisabled: isBlogPostTemplateButCurrentPageIsNotBlog,
		isCurrentPageTemplate: isBlogPostPage,
		isSelectedDemoPart: isBlogPostDemoPart,
	};
};

const SingleNoticeText = memo( ( props ) => {
	const { firstPost } = useSelect( ( select ) => {
		const { getEntityRecords } = select( 'core' );

		const posts = getEntityRecords( 'postType', 'post', { per_page: 1 } );
		const firstPost = _.get( posts, '0' );
		return {
			firstPost,
		};
	}, [] );
	return (
		<NoticeText
			description={ __(
				'This content can be imported only on the singe post template',
				'kubio',
				'kubio'
			) }
			actionLabel={ __( 'Switch to the singe post template', 'kubio' ) }
			firstPost={ firstPost }
			NoticeActionComponent={ SingleNoticeActionComponent }
			{ ...props }
		/>
	);
} );

export { useDisableSinglePostTemplate };
