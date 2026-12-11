import { useMemo } from '@wordpress/element';
import { KubioSectionsTags } from '@kubio/utils';
import {
	SectionsPageWrapper,
	useSectionPageContext,
} from '../sections-page-wrapper';

import { FilteredListWrapper, useFilteredList } from '../../../contexts';

/**
 * We compute again the list of section with all filters besides public tags so the tags works as expected. Without this when you click on tag
 * you only see the sections from tag tag and the rest of the tags disspaers
 *
 * @return {Object} The section tags, computed from the filtered sections list.
 * @class
 */
const KubioSectionsTagsWithData = () => {
	const { activeTag, setActiveTag } = useSectionPageContext();

	return (
		<SectionsPageWrapper
			activeTag={ activeTag }
			setActiveTag={ setActiveTag }
			filterByPublicTag={ false }
		>
			<FilteredListWrapper>
				<KubioSectionsTagsWithDataInner />
			</FilteredListWrapper>
		</SectionsPageWrapper>
	);
};

const KubioSectionsTagsWithDataInner = () => {
	const { list } = useFilteredList();
	const { activeTag, setActiveTag } = useSectionPageContext();
	const availableTags = useMemo( () => {
		// using set to ensure uniqueness
		const tags = new Set();

		list.forEach( ( pattern ) => {
			( pattern.publicTags || [] ).forEach( ( tag ) => tags.add( tag ) );
		} );

		return [ ...tags ];
	}, [ list ] );
	return (
		<>
			{ !! availableTags.length && (
				<KubioSectionsTags
					activeTag={ activeTag }
					setActiveTag={ setActiveTag }
					availableTagSlugs={ availableTags }
				/>
			) }
		</>
	);
};

export { KubioSectionsTagsWithData };
