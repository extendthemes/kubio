import { PaginationNumbersComponent } from './component';
import { Content } from './inspector/content';
import { Style } from './inspector/style';
import { Toolbar } from './toolbar';

const PaginationNumbersEdit = ( props ) => {
	return (
		<>
			<Toolbar />
			<Style />
			<Content />
			<PaginationNumbersComponent { ...props } />
		</>
	);
};

export { PaginationNumbersEdit };
