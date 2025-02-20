import { PaginationNumbersComponent } from './component';
import { Content } from './inspector/content';
import { Style } from './inspector/style';

const PaginationNumbersEdit = ( props ) => {
	return (
		<>
			<Style />
			<Content />
			<PaginationNumbersComponent { ...props } />
		</>
	);
};

export { PaginationNumbersEdit };
