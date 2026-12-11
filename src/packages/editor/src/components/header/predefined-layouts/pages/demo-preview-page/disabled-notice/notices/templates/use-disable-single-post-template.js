import { __ } from '@wordpress/i18n';
import { blogPostTemplatesSlugs } from '../../../../../config';
import { NoticeText } from '../../../disabled-notice';
import { memo } from '@wordpress/element';
import { useSelect } from '@wordpress/data';
import _ from 'lodash';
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
		return {
			firstPost: _.get( posts, '0' ),
		};
	}, [] );
	return (
		<NoticeText
			description={ __(
				'This content can be imported only on the single post template',
				'kubio'
			) }
			actionLabel={ __( 'Switch to the single post template', 'kubio' ) }
			firstPost={ firstPost }
			NoticeActionComponent={ SingleNoticeActionComponent }
			{ ...props }
		/>
	);
} );

export { useDisableSinglePostTemplate };
