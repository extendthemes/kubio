import { SearchForm } from './component';
import { withPropsChecker } from '@kubio/core';
import { Content } from './inspector/content';
import { Style } from './inspector/style';

function SearchFormEdit( props ) {
	return (
		<>
			<Content />
			<Style { ...props } />
			<SearchForm { ...props } />
		</>
	);
}

export default withPropsChecker( SearchFormEdit );
