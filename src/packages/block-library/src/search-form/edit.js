import { SearchForm } from './component';
import { Content } from './inspector/content';
import { Style } from './inspector/style';
import { Toolbar } from './toolbar';

function SearchFormEdit( props ) {
	return (
		<>
			<Toolbar />
			<Content />
			<Style { ...props } />
			<SearchForm { ...props } />
		</>
	);
}

export default SearchFormEdit;
