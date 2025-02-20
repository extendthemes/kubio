import { Content } from './content';
import { Style } from './style';

const MenuInspector = ( props ) => {
	const { isSelected } = props;

	return (
		isSelected && (
			<>
				<Content { ...props } />
				<Style { ...props } />
			</>
		)
	);
};

export { MenuInspector };
