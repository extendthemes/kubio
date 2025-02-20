import { useSelect } from '@wordpress/data';
import _ from 'lodash';
import { useGetGlobalSessionProp } from '@kubio/editor-data';
import { useDisableBlogTemplate } from './use-disable-blog-template';
import { useDisableSinglePostTemplate } from './use-disable-single-post-template';
import { useDisableSearchTemplate } from './use-disable-search-template';
import { useDisableNotFoundTemplate } from './use-disable-not-found-template';

const useDisableSystemTemplates = ( selectedDemoPart ) => {
	const { fseTemplateSlug, page } = useSelect( ( select ) => {
		const { getPage = _.noop, getTemplateId = _.noop } =
			select( 'kubio/edit-site' ) || {};
		const page = getPage();
		const templateId = getTemplateId() || '';
		const fseTemplateSlug = _.get( templateId.split( '//' ), '[1]' );
		return {
			page,
			fseTemplateSlug,
		};
	}, [] );

	const urlTemplatesMap = useGetGlobalSessionProp(
		'urlBasedTemplatesMap',
		{}
	);
	const classicTemplateSlug = urlTemplatesMap[ page?.path ];
	const templateSlug = fseTemplateSlug
		? fseTemplateSlug
		: classicTemplateSlug;
	const blog = useDisableBlogTemplate( {
		templateSlug,
		selectedDemoPart,
	} );
	const single = useDisableSinglePostTemplate( {
		templateSlug,
		selectedDemoPart,
	} );

	const search = useDisableSearchTemplate( {
		templateSlug,
		selectedDemoPart,
	} );

	const notFound = useDisableNotFoundTemplate( {
		templateSlug,
		selectedDemoPart,
	} );
	return [ single, blog, search, notFound ];
};

export { useDisableSystemTemplates };
